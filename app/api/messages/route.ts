import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Message } from "@/models/Message";

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  try {
    await dbConnect();
    const messages = await Message.find({ isActive: true })
      .sort({ priority: -1, createdAt: -1 })
      .lean();
    return NextResponse.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}
