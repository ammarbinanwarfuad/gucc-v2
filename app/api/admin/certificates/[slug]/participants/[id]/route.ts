import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { CertificateParticipant } from "@/models/CertificateParticipant";

// PUT edit participant
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ slug: string; id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { id } = await params;
        const body = await request.json();
        await dbConnect();
        const participant = await CertificateParticipant.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true }
        );
        if (!participant) {
            return NextResponse.json({ error: "Participant not found" }, { status: 404 });
        }
        return NextResponse.json(participant);
    } catch (error) {
        console.error("Error updating participant:", error);
        return NextResponse.json({ error: "Failed to update participant" }, { status: 500 });
    }
}

// DELETE participant
export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ slug: string; id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { id } = await params;
        await dbConnect();
        const participant = await CertificateParticipant.findByIdAndDelete(id);
        if (!participant) {
            return NextResponse.json({ error: "Participant not found" }, { status: 404 });
        }
        return NextResponse.json({ message: "Participant deleted" });
    } catch (error) {
        console.error("Error deleting participant:", error);
        return NextResponse.json({ error: "Failed to delete participant" }, { status: 500 });
    }
}
