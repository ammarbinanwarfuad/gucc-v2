import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Certificate } from "@/models/Certificate";

// GET all active certificate events (public)
export async function GET() {
    try {
        await dbConnect();
        const certs = await Certificate.find({ isActive: true, templateUrl: { $ne: "" } }).sort({ createdAt: -1 });
        return NextResponse.json(certs);
    } catch (error) {
        console.error("Error fetching certificates:", error);
        return NextResponse.json({ error: "Failed to fetch certificates" }, { status: 500 });
    }
}
