import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";
import { OrganizationConfig } from "@/models/OrganizationConfig";
import { Position } from "@/models/Position";

// GET /api/admin/executives - List all years
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const executives = await Executive.find().sort({ year: -1 });

    // Get position counts for each year
    const executivesWithCounts = await Promise.all(
      executives.map(async (exec) => {
        const count = await Position.countDocuments({ year: exec.year });
        return {
          ...exec.toObject(),
          totalExecutives: count
        };
      })
    );

    return NextResponse.json(executivesWithCounts);
  } catch (error) {
    console.error("Error fetching executives:", error);
    return NextResponse.json(
      { error: "Failed to fetch executives" },
      { status: 500 }
    );
  }
}

// POST /api/admin/executives - Create new year
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();

    // Validate required fields
    if (!body.year || !body.organizationType) {
      return NextResponse.json(
        { error: "Year and organizationType are required" },
        { status: 400 }
      );
    }

    // Check if year already exists
    const existing = await Executive.findOne({ year: body.year });
    if (existing) {
      return NextResponse.json(
        { error: "Year already exists" },
        { status: 409 }
      );
    }

    // Create executive year
    const { year, organizationType } = body;
    if (!year) {
      return NextResponse.json({ error: "Year is required" }, { status: 400 });
    }

    const executive = await Executive.create({
      year: String(year),
      organizationType: String(organizationType),
      createdBy: String(session.user.email)
    });

    // Create organization config if not simple
    if (body.organizationType !== "simple" && body.divisions) {
      await OrganizationConfig.create({
        year: body.year,
        type: body.organizationType,
        divisions: body.divisions
      });
    }

    // If copyFrom is provided, copy positions from that year
    if (body.copyFrom) {
      const sourcePositions = await Position.find({ year: body.copyFrom });

      if (sourcePositions.length > 0) {
        const newPositions = sourcePositions.map(pos => ({
          personId: pos.personId,
          year: body.year,
          position: pos.position,
          divisionKey: pos.divisionKey,
          divisionLabel: pos.divisionLabel,
          displayOrder: pos.displayOrder
        }));

        await Position.insertMany(newPositions);
      }
    }

    return NextResponse.json(executive, { status: 201 });
  } catch (error) {
    console.error("Error creating executive year:", error);
    return NextResponse.json(
      { error: "Failed to create executive year" },
      { status: 500 }
    );
  }
}
