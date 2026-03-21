import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { CertificateParticipant } from "@/models/CertificateParticipant";

type AnyRow = Record<string, string | number | undefined>;

/** Parse CSV text into row objects, correctly handling quoted fields with commas inside. */
function parseCSV(text: string): AnyRow[] {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) return [];

    function parseLine(line: string): string[] {
        const result: string[] = [];
        let current = "";
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            if (line[i] === '"') {
                if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
                else inQuotes = !inQuotes;
            } else if (line[i] === "," && !inQuotes) {
                result.push(current.trim());
                current = "";
            } else {
                current += line[i];
            }
        }
        result.push(current.trim());
        return result;
    }

    const headers = parseLine(lines[0]);
    return lines.slice(1).filter((l) => l.trim()).map((line) => {
        const values = parseLine(line);
        const row: AnyRow = {};
        headers.forEach((h, i) => { row[h] = values[i] ?? ""; });
        return row;
    });
}

/**
 * Auto-detect columns from any CSV/JSON row and map to our participant schema.
 * Works for any event — not tied to a specific column template.
 */
function normalizeAnyRow(row: AnyRow): {
    teamName: string;
    university: string;
    members: { fullName: string; email: string; gender: string }[];
} {
    const keys = Object.keys(row);
    // Normalize a string: lowercase, strip all non-alphanumeric chars for fuzzy matching
    const norm = (s: string) => s.toLowerCase().replace(/[\s_\-\/\\()"']+/g, "");

    const findKey = (aliases: string[]) => keys.find((k) => aliases.includes(norm(k))) ?? null;

    const teamNameKey = findKey(["teamname", "team", "groupname", "group"]);
    const universityKey = findKey([
        "university", "universityinstitutename", "institution",
        "college", "school", "institutename", "universityname", "institute",
    ]);

    // Member sub-field base aliases
    const NAME_BASES = ["fullname", "name", "membername", "participantname", "studentname"];
    const EMAIL_BASES = ["email", "emailaddress", "mail"];
    const GENDER_BASES = ["gender", "sex"];

    /**
     * Extract base normalized name + group index from a header.
     * e.g. "Full Name"    → { base: "fullname", idx: 0 }
     *      "Full Name__1" → { base: "fullname", idx: 1 }
     *      "Email 2"      → { base: "email",    idx: 2 }
     *      "Gender (3)"   → { base: "gender",   idx: 3 }
     */
    function parseHeader(header: string): { base: string; idx: number } {
        const m = header.match(/^(.*?)(?:_{1,2}(\d+)|[ ]+(\d+)|\((\d+)\))?\s*$/);
        const base = norm(m ? m[1] : header);
        const rawNum = m ? (m[2] ?? m[3] ?? m[4]) : undefined;
        return { base, idx: rawNum ? parseInt(rawNum) : 0 };
    }

    type MemberGroup = { nameKey?: string; emailKey?: string; genderKey?: string };
    const groups = new Map<number, MemberGroup>();

    for (const k of keys) {
        if (k === teamNameKey || k === universityKey) continue;
        const { base, idx } = parseHeader(k);
        if (NAME_BASES.includes(base)) {
            const g = groups.get(idx) ?? {};
            g.nameKey = k;
            groups.set(idx, g);
        } else if (EMAIL_BASES.includes(base)) {
            const g = groups.get(idx) ?? {};
            g.emailKey = k;
            groups.set(idx, g);
        } else if (GENDER_BASES.includes(base)) {
            const g = groups.get(idx) ?? {};
            g.genderKey = k;
            groups.set(idx, g);
        }
    }

    const members = Array.from(groups.entries())
        .sort(([a], [b]) => a - b)
        .map(([, g]) => ({
            fullName: g.nameKey ? String(row[g.nameKey] ?? "").trim() : "",
            email: g.emailKey ? String(row[g.emailKey] ?? "").trim() : "",
            gender: g.genderKey ? String(row[g.genderKey] ?? "").trim() : "",
        }))
        .filter((m) => m.fullName);

    // Fallback: no recognized member columns — try any "name"-like or first unused key
    if (members.length === 0) {
        const used = new Set([teamNameKey, universityKey].filter(Boolean) as string[]);
        const fallbackNameKey =
            keys.find((k) => !used.has(k) && norm(k).includes("name")) ??
            keys.find((k) => !used.has(k));
        if (fallbackNameKey) {
            const emailKey = keys.find((k) => !used.has(k) && norm(k).includes("email"));
            const genderKey = keys.find((k) => !used.has(k) && (norm(k).includes("gender") || norm(k).includes("sex")));
            const fullName = String(row[fallbackNameKey] ?? "").trim();
            if (fullName) {
                members.push({
                    fullName,
                    email: emailKey ? String(row[emailKey] ?? "").trim() : "",
                    gender: genderKey ? String(row[genderKey] ?? "").trim() : "",
                });
            }
        }
    }

    return {
        teamName: teamNameKey ? String(row[teamNameKey] ?? "").trim() : "",
        university: universityKey ? String(row[universityKey] ?? "").trim() : "",
        members,
    };
}

// POST bulk upload participants (JSON array or CSV with any column structure)
export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { slug } = await params;
        const contentType = request.headers.get("content-type") || "";

        let rows: AnyRow[] = [];

        if (contentType.includes("application/json")) {
            rows = await request.json();
        } else if (contentType.includes("text/csv") || contentType.includes("text/plain")) {
            rows = parseCSV(await request.text());
        } else {
            return NextResponse.json(
                { error: "Unsupported content type. Use application/json or text/csv." },
                { status: 415 }
            );
        }

        if (!Array.isArray(rows) || rows.length === 0) {
            return NextResponse.json({ error: "No data provided" }, { status: 400 });
        }

        await dbConnect();

        const docs = rows
            .map((row) => ({ eventSlug: slug, ...normalizeAnyRow(row) }))
            .filter((doc) => doc.members.length > 0);

        const skipped = rows.length - docs.length;
        const result = await CertificateParticipant.insertMany(docs, { ordered: false });

        return NextResponse.json({ inserted: result.length, skipped }, { status: 201 });
    } catch (error) {
        console.error("Error bulk uploading participants:", error);
        return NextResponse.json({ error: "Failed to bulk upload participants" }, { status: 500 });
    }
}
