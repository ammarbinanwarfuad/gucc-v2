import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Certificate } from "@/models/Certificate";
import { Event } from "@/models/Event";
import { CertificateParticipant } from "@/models/CertificateParticipant";

// GET one certificate config
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { slug } = await params;
        await dbConnect();
        const cert = await Certificate.findOne({ eventSlug: slug });
        if (!cert) {
            return NextResponse.json({ error: "Certificate config not found" }, { status: 404 });
        }
        return NextResponse.json(cert);
    } catch (error) {
        console.error("Error fetching certificate:", error);
        return NextResponse.json({ error: "Failed to fetch certificate" }, { status: 500 });
    }
}

// PUT update config (toggle active, update dates, etc.)
export async function PUT(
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
        await dbConnect();
        const cert = await Certificate.findOneAndUpdate(
            { eventSlug: slug },
            { $set: body },
            { new: true, strict: false }
        );
        if (!cert) {
            return NextResponse.json({ error: "Certificate config not found" }, { status: 404 });
        }
        return NextResponse.json(cert);
    } catch (error) {
        console.error("Error updating certificate:", error);
        return NextResponse.json({ error: "Failed to update certificate" }, { status: 500 });
    }
}

// DELETE config and unmark event
export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { slug } = await params;
        await dbConnect();
        await Certificate.findOneAndDelete({ eventSlug: slug });
        await CertificateParticipant.deleteMany({ eventSlug: slug });
        await Event.findOneAndUpdate({ slug }, { hasCertificate: false });
        return NextResponse.json({ message: "Certificate config deleted" });
    } catch (error) {
        console.error("Error deleting certificate:", error);
        return NextResponse.json({ error: "Failed to delete certificate" }, { status: 500 });
    }
}
