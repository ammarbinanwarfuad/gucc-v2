import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";

export async function POST(request: Request) {
  try {
    const { studentId, personId, avatarPosition, avatarScale } = await request.json();

    if ((!studentId && !personId) || !avatarPosition || avatarScale === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    await dbConnect();

    // Support both studentId (students) and _id (faculty without studentId)
    const query = studentId ? { studentId } : { _id: personId };
    const person = await Person.findOneAndUpdate(
      query,
      { avatarPosition, avatarScale },
      { new: true }
    );

    if (!person) {
      return NextResponse.json(
        { error: "Executive not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Avatar settings saved successfully"
    });
  } catch (error) {
    console.error("Error saving avatar settings:", error);
    return NextResponse.json(
      { error: "Failed to save avatar settings" },
      { status: 500 },
    );
  }
}
