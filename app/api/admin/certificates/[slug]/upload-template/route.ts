import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Certificate } from "@/models/Certificate";
import cloudinary from "@/lib/cloudinary/config";

export async function POST(
    request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { slug } = await params;
        const formData = await request.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }
        if (!file.name.toLowerCase().endsWith(".svg")) {
            return NextResponse.json({ error: "Only SVG files are allowed" }, { status: 400 });
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        const uploadResult = await new Promise<{ secure_url: string }>(
            (resolve, reject) => {
                cloudinary.uploader
                    .upload_stream(
                        {
                            folder: "gucc/certificates/templates",
                            public_id: `cert-template-${slug}`,
                            resource_type: "raw",
                            overwrite: true,
                        },
                        (error, result) => {
                            if (error || !result) reject(error);
                            else resolve(result as { secure_url: string });
                        }
                    )
                    .end(buffer);
            }
        );

        await dbConnect();
        const cert = await Certificate.findOneAndUpdate(
            { eventSlug: slug },
            { templateUrl: uploadResult.secure_url },
            { new: true }
        );

        if (!cert) {
            return NextResponse.json({ error: "Certificate config not found" }, { status: 404 });
        }

        return NextResponse.json({ templateUrl: uploadResult.secure_url });
    } catch (error) {
        console.error("Error uploading template:", error);
        return NextResponse.json({ error: "Failed to upload template" }, { status: 500 });
    }
}
