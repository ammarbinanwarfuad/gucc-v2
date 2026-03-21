import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";
import { Position } from "@/models/Position";
import { Person } from "@/models/Person";

// GET /api/admin/executives/[year]/positions
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ year: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const { year } = await params;

        const positions = await Position.find({ year })
            .populate("personId")
            .sort({ displayOrder: 1, createdAt: 1 });

        return NextResponse.json({ positions });
    } catch (error) {
        console.error("Error fetching positions:", error);
        return NextResponse.json({ error: "Failed to fetch positions" }, { status: 500 });
    }
}

// POST /api/admin/executives/[year]/positions
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ year: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const { year } = await params;

        // Ensure the year exists
        const executive = await Executive.findOne({ year });
        if (!executive) {
            return NextResponse.json({ error: "Year not found" }, { status: 404 });
        }

        const body = await request.json();
        const { personId, position, divisionKey, divisionLabel, displayOrder, newPerson, personTypeOverride } = body;

        let resolvedPersonId = personId;

        // If creating a new person inline
        if (!personId && newPerson) {
            const created = await Person.create({
                name: newPerson.name,
                type: newPerson.type ?? "student",
                studentId: newPerson.studentId || undefined,
                email: newPerson.email || undefined,
                designation: newPerson.designation || undefined,
                contact: newPerson.contact || undefined,
                isActive: true,
            });
            resolvedPersonId = created._id;
        }

        // If caller wants to (re)set an existing person's type (e.g. mark as faculty)
        if (resolvedPersonId && personTypeOverride) {
            await Person.findByIdAndUpdate(resolvedPersonId, { type: personTypeOverride });
        }

        if (!resolvedPersonId) {
            return NextResponse.json({ error: "personId or newPerson is required" }, { status: 400 });
        }

        if (!position) {
            return NextResponse.json({ error: "position title is required" }, { status: 400 });
        }

        const newPosition = await Position.create({
            personId: resolvedPersonId,
            year,
            position,
            divisionKey: divisionKey || null,
            divisionLabel: divisionLabel || null,
            displayOrder: displayOrder ?? 999,
        });

        const populated = await newPosition.populate("personId");

        return NextResponse.json({ position: populated }, { status: 201 });
    } catch (error: unknown) {
        console.error("Error creating position:", error);
        const msg = error instanceof Error ? error.message : "Failed to create position";
        // Duplicate key
        if (typeof error === "object" && error !== null && "code" in error && (error as { code: number }).code === 11000) {
            return NextResponse.json({ error: "This person already has this position in this division for this year" }, { status: 409 });
        }
        return NextResponse.json({ error: msg }, { status: 500 });
    }
}
