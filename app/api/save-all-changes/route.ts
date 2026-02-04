import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";

export async function POST(request: Request) {
  try {
    const { year } = await request.json();

    if (!year) {
      return NextResponse.json(
        { error: "Missing required year field" },
        { status: 400 },
      );
    }

    await dbConnect();

    // In MongoDB, changes are already persisted when individual
    // avatar settings are saved via the save-avatar endpoint
    // This endpoint is kept for compatibility with the UI
    // but doesn't need to do anything since MongoDB auto-saves

    return NextResponse.json({
      success: true,
      message: `All changes for year ${year} are already saved in MongoDB`,
    });
  } catch (error) {
    console.error("Error saving all changes:", error);
    return NextResponse.json(
      { error: "Failed to save all changes" },
      { status: 500 },
    );
  }
}
