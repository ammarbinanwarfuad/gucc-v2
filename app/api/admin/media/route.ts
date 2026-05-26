import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Media } from "@/models/Media";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const media = await Media.find({}).sort({ createdAt: -1 });
    return NextResponse.json(media);
  } catch (error) {
    console.error("Error fetching media:", error);
    return NextResponse.json(
      { error: "Failed to fetch media" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const urlEntry = formData.get("url");
    const nameEntry = formData.get("name");

    if (typeof urlEntry !== "string") {
      return NextResponse.json(
        { error: "Invalid media URL" },
        { status: 400 }
      );
    }

    const url = urlEntry;
    const name = typeof nameEntry === "string" ? nameEntry : "";

    await dbConnect();

    const media = await Media.create({
      url,
      publicId: `manual-${Date.now()}`,
      name: name || url.split("/").pop() || "Untitled",
      type: "image",
      uploadedBy: (session.user as { email?: string }).email || 'unknown',
    });

    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    console.error("Error creating media:", error);
    return NextResponse.json(
      { error: "Failed to create media" },
      { status: 500 }
    );
  }
}
