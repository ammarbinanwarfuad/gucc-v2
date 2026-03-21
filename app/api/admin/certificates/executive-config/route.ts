import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { ExecutiveCertificateConfig } from "@/models/ExecutiveCertificateConfig";

// GET the global executive certificate config (upsert if missing)
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        await dbConnect();
        let config = await ExecutiveCertificateConfig.findOne({});
        if (!config) {
            config = await ExecutiveCertificateConfig.create({});
        }
        return NextResponse.json(config);
    } catch (error) {
        console.error("Error fetching executive cert config:", error);
        return NextResponse.json({ error: "Failed to fetch config" }, { status: 500 });
    }
}

// PUT update the global config
export async function PUT(request: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        const body = await request.json();
        await dbConnect();
        let config = await ExecutiveCertificateConfig.findOne({});
        if (!config) {
            const created = await ExecutiveCertificateConfig.create([body]);
            config = created[0];
        } else {
            Object.assign(config, body);
            await config.save();
        }
        return NextResponse.json(config);
    } catch (error) {
        console.error("Error updating executive cert config:", error);
        return NextResponse.json({ error: "Failed to update config" }, { status: 500 });
    }
}
