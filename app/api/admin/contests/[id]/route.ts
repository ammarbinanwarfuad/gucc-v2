import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { dbConnect } from "@/lib/db/mongoose";
import { Contest } from "@/models/Contest";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    // Parse teams from comma-separated string
    const teamArray = teams
      ? teams.split(",").map((teamName: string, index: number) => ({
          name: teamName.trim(),
          members: [],
          rank: index === 0 && bestRank ? parseInt(bestRank) : undefined,
        }))
      : [];

    const { id } = await params;
    const contest = await Contest.findByIdAndUpdate(
      id,
      {
        title,
        type,
        contestType,
        timestamp: new Date(timestamp),
        teams: teamArray,
      },
      { new: true }
    );

    if (!contest) {
      return NextResponse.json({ error: "Contest not found" }, { status: 404 });
    }

    return NextResponse.json(contest);
  } catch (error) {
    console.error("Error updating contest:", error);
    return NextResponse.json(
      { error: "Failed to update contest" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const { id } = await params;
    const contest = await Contest.findByIdAndDelete(id);

    if (!contest) {
      return NextResponse.json({ error: "Contest not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Contest deleted successfully" });
  } catch (error) {
    console.error("Error deleting contest:", error);
    return NextResponse.json(
      { error: "Failed to delete contest" },
      { status: 500 }
    );
  }
}
