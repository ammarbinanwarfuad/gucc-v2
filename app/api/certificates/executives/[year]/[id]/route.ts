import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Position } from "@/models/Position";
import { ExecutiveCertificateConfig } from "@/models/ExecutiveCertificateConfig";

// GET one executive's position + person data + cert config (public)
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ year: string; id: string }> }
) {
    try {
        const { year, id } = await params;
        await dbConnect();

        const [position, config] = await Promise.all([
            Position.findOne({ _id: id, year }).populate("personId"),
            ExecutiveCertificateConfig.findOne({ isActive: true }),
        ]);

        if (!position) {
            return NextResponse.json({ error: "Executive not found" }, { status: 404 });
        }
        if (!config || !config.templateUrl) {
            return NextResponse.json({ error: "Executive certificates are not active" }, { status: 404 });
        }

        return NextResponse.json({ position, config });
    } catch (error) {
        console.error("Error fetching executive cert data:", error);
        return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
    }
}
