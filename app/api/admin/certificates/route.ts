import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Certificate } from "@/models/Certificate";
import { Event } from "@/models/Event";

// GET all certificate configs
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        await dbConnect();
        const certs = await Certificate.find({}).sort({ createdAt: -1 });
        return NextResponse.json(certs);
    } catch (error) {
        console.error("Error fetching certificates:", error);
        return NextResponse.json({ error: "Failed to fetch certificates" }, { status: 500 });
    }
}

// POST create certificate config for an event
export async function POST(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const { eventSlug, eventTitle, eventDate, organization } = await request.json();
        if (!eventSlug || !eventTitle) {
            return NextResponse.json({ error: "eventSlug and eventTitle are required" }, { status: 400 });
        }
        await dbConnect();

        // Mark event as hasCertificate
        await Event.findOneAndUpdate({ slug: eventSlug }, { hasCertificate: true });

        const cert = await Certificate.create({
            eventSlug,
            eventTitle,
            eventDate: eventDate || "",
            organization: organization || "Green University Computer Club (GUCC)",
            isActive: false,
        });
        return NextResponse.json(cert, { status: 201 });
    } catch (error) {
        console.error("Error creating certificate config:", error);
        return NextResponse.json({ error: "Failed to create certificate config" }, { status: 500 });
    }
}
