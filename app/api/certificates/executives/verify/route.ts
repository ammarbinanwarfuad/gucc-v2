import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import { Position } from "@/models/Position";
import { ExecutiveCertificateConfig } from "@/models/ExecutiveCertificateConfig";

// POST verify executive by name + email + year
export async function POST(request: Request) {
    try {
        const { name, email, role, year } = await request.json();

        if (!email || !year) {
            return NextResponse.json({ error: "Email and year are required" }, { status: 400 });
        }

        await dbConnect();

        // Check certs are active
        const config = await ExecutiveCertificateConfig.findOne({ isActive: true });
        if (!config || !config.templateUrl) {
            return NextResponse.json({ error: "Executive certificates are not currently active" }, { status: 404 });
        }

        const emailNorm = email.trim().toLowerCase();

        // Find person by email (check both .email and .mail fields)
        let person = await Person.findOne({
            $or: [
                { email: { $regex: new RegExp(`^${emailNorm}$`, "i") } },
                { mail: { $regex: new RegExp(`^${emailNorm}$`, "i") } },
            ],
        });

        // Fallback: match by name + year if email not found
        if (!person && name?.trim()) {
            const nameNorm = name.trim();
            person = await Person.findOne({
                name: { $regex: new RegExp(nameNorm, "i") },
            });
        }

        if (!person) {
            return NextResponse.json({ error: "No executive found matching your details. Please check your email and try again." }, { status: 404 });
        }

        // Validate name matches (if both provided) — loose check
        if (name?.trim()) {
            const nameMatch = person.name.toLowerCase().includes(name.trim().toLowerCase()) ||
                name.trim().toLowerCase().includes(person.name.toLowerCase().split(" ")[0].toLowerCase());
            if (!nameMatch) {
                return NextResponse.json({ error: "Name does not match our records for this email." }, { status: 404 });
            }
        }

        // Find their positions for the given year
        const positionQuery: Record<string, unknown> = {
            personId: person._id,
            year: year.toString(),
        };
        if (role?.trim()) {
            positionQuery.position = { $regex: new RegExp(role.trim(), "i") };
        }
        const positions = await Position.find(positionQuery).sort({ displayOrder: 1 });

        if (positions.length === 0) {
            const roleHint = role?.trim() ? ` with role "${role.trim()}"` : "";
            return NextResponse.json({
                error: `No executive position found for ${person.name} in ${year}${roleHint}. Please verify the details are correct.`,
            }, { status: 404 });
        }

        return NextResponse.json(
            positions.map((pos) => ({
                positionId: pos._id,
                year: pos.year,
                position: pos.position,
                divisionKey: pos.divisionKey ?? "main",
                divisionLabel: pos.divisionLabel ?? pos.divisionKey ?? "Main Panel",
                personName: person!.name,
            }))
        );
    } catch (error) {
        console.error("Error verifying executive:", error);
        return NextResponse.json({ error: "Verification failed" }, { status: 500 });
    }
}
