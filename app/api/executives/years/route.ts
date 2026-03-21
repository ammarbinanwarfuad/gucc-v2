import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";

// GET /api/executives/years - Public: returns all years that have executive data
export async function GET() {
    try {
        await dbConnect();
        const executives = await Executive.find({}).select("year").sort({ year: -1 }).lean();
        const years = executives.map((e) => e.year);
        return NextResponse.json({ years });
    } catch (error) {
        console.error("Error fetching executive years:", error);
        return NextResponse.json({ error: "Failed to fetch years" }, { status: 500 });
    }
}
