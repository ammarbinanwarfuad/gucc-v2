import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import { Position } from "@/models/Position";

// GET /api/admin/persons/search?q=NAME&type=student|faculty&limit=10
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();

        const { searchParams } = new URL(request.url);
        const q = searchParams.get("q")?.trim() || "";
        const type = searchParams.get("type") || "";
        const limit = Math.min(parseInt(searchParams.get("limit") || "15"), 50);

        if (!q || q.length < 2) {
            return NextResponse.json({ persons: [] });
        }

        const query: Record<string, unknown> = {
            $or: [
                { name: { $regex: q, $options: "i" } },
                { studentId: { $regex: q, $options: "i" } },
                { email: { $regex: q, $options: "i" } },
            ],
        };

        if (type) query.type = type;

        const persons = await Person.find(query)
            .select("_id name studentId email type designation avatarUrl")
            .limit(limit)
            .lean();

        // For each person get their most recent position (hint for UI)
        const personIds = persons.map((p) => p._id);
        const lastPositions = await Position.find({ personId: { $in: personIds } })
            .sort({ year: -1 })
            .select("personId year position divisionLabel")
            .lean();

        // Build a map of personId -> last position
        const lastPosMap: Record<string, { year: string; position: string; divisionLabel?: string }> = {};
        for (const lp of lastPositions) {
            const key = String(lp.personId);
            if (!lastPosMap[key]) {
                lastPosMap[key] = {
                    year: lp.year,
                    position: lp.position,
                    divisionLabel: lp.divisionLabel ?? undefined,
                };
            }
        }

        const result = persons.map((p) => ({
            ...p,
            lastPosition: lastPosMap[String(p._id)] ?? null,
        }));

        return NextResponse.json({ persons: result });
    } catch (error) {
        console.error("Error searching persons:", error);
        return NextResponse.json({ error: "Failed to search persons" }, { status: 500 });
    }
}
