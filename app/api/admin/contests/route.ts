import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { dbConnect } from "@/lib/db/mongoose";
import { Contest } from "@/models/Contest";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const contests = await Contest.find({}).sort({ timestamp: -1 });
    return NextResponse.json(contests);
  } catch (error) {
    console.error("Error fetching contests:", error);
    return NextResponse.json(
      { error: "Failed to fetch contests" },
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

    const body = await request.json();
    const { type, contestType, timestamp, teams, bestRank } = body;

    await dbConnect();

    // Auto-generate title from type and date
    const date = new Date(timestamp);
    const title = `${type} ${date.getFullYear()}`;

    const slug = `${title}-${Date.now()}`
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

    // Parse teams from comma-separated string
    const teamArray = teams
      ? teams.split(",").map((teamName: string, index: number) => ({
          name: teamName.trim(),
          members: [],
          rank: index === 0 && bestRank ? parseInt(bestRank) : undefined,
        }))
      : [];

    const contest = await Contest.create({
      title,
      slug,
      timestamp: new Date(timestamp),
      type,
      contestType,
      teams: teamArray,
      links: {},
    });

    return NextResponse.json(contest, { status: 201 });
  } catch (error) {
    console.error("Error creating contest:", error);
    return NextResponse.json(
      { error: "Failed to create contest" },
      { status: 500 }
    );
  }
}
