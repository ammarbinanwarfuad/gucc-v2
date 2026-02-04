import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import cloudinary from "@/lib/cloudinary/config";
import { dbConnect } from "@/lib/db/mongoose";
import { Media } from "@/models/Media";

export async function POST(request: Request) {
  try {
    console.log("Upload API called");
    
    const session = await getServerSession(authOptions);
    console.log("Session:", session ? "Authenticated" : "Not authenticated");
    
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    console.log("File received:", file ? file.name : "No file");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataURI = `data:${file.type};base64,${base64}`;

    console.log("Uploading to Cloudinary...");

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "gucc-v2",
    });

    console.log("Upload successful:", result.secure_url);

    // Save to database
    await dbConnect();
    await Media.create({
      url: result.secure_url,
      publicId: result.public_id,
      name: file.name,
      type: "image",
      size: file.size,
      uploadedBy: (session.user as { email?: string }).email || 'unknown',
    });

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload image" },
      { status: 500 }
    );
  }
}
