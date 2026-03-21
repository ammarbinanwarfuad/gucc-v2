import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Certificate } from "@/models/Certificate";
import { CertificateParticipant } from "@/models/CertificateParticipant";

// POST verify participant by email (+ optional teamName)
export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const { slug } = await params;
        const { email, teamName } = await request.json();

        if (!email) {
            return NextResponse.json({ error: "Email is required" }, { status: 400 });
        }

        await dbConnect();

        const cert = await Certificate.findOne({ eventSlug: slug, isActive: true });
        if (!cert) {
            return NextResponse.json({ error: "Certificate not available for this event" }, { status: 404 });
        }

        const emailNorm = email.trim().toLowerCase();
        const query: Record<string, unknown> = {
            eventSlug: slug,
            "members.email": { $regex: new RegExp(`^${emailNorm}$`, "i") },
        };
        if (teamName && teamName.trim()) {
            query.teamName = { $regex: new RegExp(teamName.trim(), "i") };
        }

        const participants = await CertificateParticipant.find(query);

        if (participants.length === 0) {
            return NextResponse.json({ error: "Participant not found" }, { status: 404 });
        }

        // Return minimal info — client will redirect to verify page
        return NextResponse.json(
            participants.map((p) => ({
                _id: p._id,
                teamName: p.teamName,
                university: p.university,
                members: p.members,
            }))
        );
    } catch (error) {
        console.error("Error verifying participant:", error);
        return NextResponse.json({ error: "Verification failed" }, { status: 500 });
    }
}
