import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { CertificateParticipant } from "@/models/CertificateParticipant";

// GET participants list for an event
export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { slug } = await params;
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "50");
        const skip = (page - 1) * limit;

        await dbConnect();
        const [participants, total] = await Promise.all([
            CertificateParticipant.find({ eventSlug: slug })
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 }),
            CertificateParticipant.countDocuments({ eventSlug: slug }),
        ]);
        return NextResponse.json({ participants, total, page, limit });
    } catch (error) {
        console.error("Error fetching participants:", error);
        return NextResponse.json({ error: "Failed to fetch participants" }, { status: 500 });
    }
}

// POST add one participant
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
        const body = await request.json();
        const { teamName, university, members } = body;

        if (!members || members.length === 0) {
            return NextResponse.json({ error: "At least one member is required" }, { status: 400 });
        }

        await dbConnect();
        const participant = await CertificateParticipant.create({
            eventSlug: slug,
            teamName: teamName || "",
            university: university || "",
            members,
        });
        return NextResponse.json(participant, { status: 201 });
    } catch (error) {
        console.error("Error adding participant:", error);
        return NextResponse.json({ error: "Failed to add participant" }, { status: 500 });
    }
}
