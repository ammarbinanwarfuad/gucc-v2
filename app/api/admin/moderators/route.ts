import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { User } from "@/models/User";
import { isSuperadmin } from "@/lib/auth/roles";
import bcrypt from "bcrypt";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !isSuperadmin(session.user)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const moderators = await User.find({
      roles: { $in: ["moderator", "superadmin"] },
    })
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    return NextResponse.json(moderators);
  } catch (error) {
    console.error("Error fetching moderators:", error);
    return NextResponse.json(
      { error: "Failed to fetch moderators" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !isSuperadmin(session.user)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, email, password } = body;

    await dbConnect();

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create moderator
    const moderator = await User.create({
      name,
      email,
      passwordHash,
      roles: ["moderator"],
    });

    // Remove password from response
    const moderatorData = moderator.toObject();
    delete (moderatorData as { passwordHash?: string }).passwordHash;

    return NextResponse.json(moderatorData, { status: 201 });
  } catch (error) {
    console.error("Error creating moderator:", error);
    return NextResponse.json(
      { error: "Failed to create moderator" },
      { status: 500 }
    );
  }
}
