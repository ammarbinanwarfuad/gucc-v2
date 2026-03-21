import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Position } from "@/models/Position";

// PATCH /api/admin/executives/[year]/positions/[positionId]
export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ year: string; positionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const { year, positionId } = await params;

        const body = await request.json();
        const { position, divisionKey, divisionLabel, displayOrder } = body;

        const updates: Record<string, unknown> = {};
        if (position !== undefined) updates.position = position;
        if (divisionKey !== undefined) updates.divisionKey = divisionKey;
        if (divisionLabel !== undefined) updates.divisionLabel = divisionLabel;
        if (displayOrder !== undefined) updates.displayOrder = displayOrder;

        const updated = await Position.findOneAndUpdate(
            { _id: positionId, year },
            { $set: updates },
            { new: true }
        ).populate("personId");

        if (!updated) {
            return NextResponse.json({ error: "Position not found" }, { status: 404 });
        }

        return NextResponse.json({ position: updated });
    } catch (error) {
        console.error("Error updating position:", error);
        return NextResponse.json({ error: "Failed to update position" }, { status: 500 });
    }
}

// DELETE /api/admin/executives/[year]/positions/[positionId]
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ year: string; positionId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await dbConnect();
        const { year, positionId } = await params;

        const deleted = await Position.findOneAndDelete({ _id: positionId, year });

        if (!deleted) {
            return NextResponse.json({ error: "Position not found" }, { status: 404 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting position:", error);
        return NextResponse.json({ error: "Failed to delete position" }, { status: 500 });
    }
}
