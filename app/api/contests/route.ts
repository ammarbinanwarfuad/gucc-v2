import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Contest } from "@/models/Contest";

export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  try {
    await dbConnect();
    
    const allContests = await Contest.find({}).sort({ timestamp: -1 }).lean();
    
    // Transform to match the expected format
    const contestsData = allContests.map((contest, index) => ({
      id: index + 1,
      type: contest.type,
      contestType: contest.contestType || "",
      timestamp: contest.timestamp.toISOString().split('T')[0],
      title: contest.title,
      teams: contest.teams,
      images: [],
      contestLink: contest.links?.contest || "",
      problemsetLink: contest.links?.problemset || "",
      standingsLink: contest.links?.standings || "",
      editorialLink: contest.links?.editorial || "",
      practiceLink: contest.links?.practice || "",
    }));
    
    return NextResponse.json(contestsData);
  } catch (error) {
    console.error("Error fetching contests:", error);
    return NextResponse.json({ error: "Failed to fetch contests" }, { status: 500 });
  }
}
