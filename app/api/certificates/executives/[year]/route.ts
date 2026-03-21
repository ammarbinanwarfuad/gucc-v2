import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Position } from "@/models/Position";

// GET all positions (with person) for a given year (public, for certificate listing)
export async function GET(
    _request: Request,
    { params }: { params: Promise<{ year: string }> }
) {
    try {
        const { year } = await params;
        await dbConnect();
        const positions = await Position.find({ year })
            .populate("personId")
            .sort({ displayOrder: 1 });
        return NextResponse.json(positions);
    } catch (error) {
        console.error("Error fetching executives:", error);
        return NextResponse.json({ error: "Failed to fetch executives" }, { status: 500 });
    }
}
