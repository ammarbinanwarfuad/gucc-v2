import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Executive } from "@/models/Executive";
import { OrganizationConfig } from "@/models/OrganizationConfig";
import { Position } from "@/models/Position";

type GroupedData = {
  year: string;
  organizationType: string | undefined;
  config?: unknown;
  positions: unknown[];
  divisions?: Record<
    string,
    {
      label: string;
      facultyMembers: unknown[];
      studentExecutives: unknown[];
    }
  >;
  facultyMembers?: unknown[];
  studentExecutives?: unknown[];
};

// GET /api/admin/executives/[year] - Get executives for a specific year
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ year: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { year } = await params;

    const executive = await Executive.findOne({ year });

    if (!executive) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 });
    }

    // Get organization config if exists
    const config = await OrganizationConfig.findOne({ year });

    // Get all positions for this year with person details
    const positions = await Position.find({ year })
      .populate("personId")
      .sort({ displayOrder: 1 });

    // Group positions by division and type
    const groupedData: GroupedData = {
      year,
      organizationType: executive.organizationType,
      config: config?.toObject(),
      positions: positions.map((position) => position.toObject())
    };

    // If has divisions, group by division
    if (config && config.divisions.length > 0) {
      const divisions: NonNullable<GroupedData["divisions"]> = {};
      groupedData.divisions = divisions;

      config.divisions.forEach(div => {
        const divPositions = positions.filter(p => p.divisionKey === div.key);

        divisions[div.key] = {
          label: div.label,
          facultyMembers: divPositions
            .filter(p => (p.personId as { type?: string }).type === "faculty")
            .map(p => ({ ...p.toObject(), person: p.personId })),
          studentExecutives: divPositions
            .filter(p => (p.personId as { type?: string }).type === "student")
            .map(p => ({ ...p.toObject(), person: p.personId }))
        };
      });
    } else {
      // Simple structure
      groupedData.facultyMembers = positions
        .filter(p => (p.personId as { type?: string }).type === "faculty")
        .map(p => ({ ...p.toObject(), person: p.personId }));

      groupedData.studentExecutives = positions
        .filter(p => (p.personId as { type?: string }).type === "student")
        .map(p => ({ ...p.toObject(), person: p.personId }));
    }

    return NextResponse.json(groupedData);
  } catch (error) {
    console.error("Error fetching year data:", error);
    return NextResponse.json(
      { error: "Failed to fetch year data" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/executives/[year] - Update year configuration
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ year: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { year } = await params;
    const body = await request.json();

    const executive = await Executive.findOneAndUpdate(
      { year },
      {
        $set: {
          organizationType: body.organizationType,
          lastModifiedBy: session.user.email
        }
      },
      { new: true }
    );

    if (!executive) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 });
    }

    // Update organization config if provided
    if (body.divisions) {
      await OrganizationConfig.findOneAndUpdate(
        { year },
        {
          type: body.organizationType,
          divisions: body.divisions
        },
        { upsert: true, new: true }
      );
    }

    return NextResponse.json(executive);
  } catch (error) {
    console.error("Error updating year:", error);
    return NextResponse.json(
      { error: "Failed to update year" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/executives/[year] - Delete entire year
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ year: string }> }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "superadmin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { year } = await params;

    // Delete all positions for this year
    await Position.deleteMany({ year });

    // Delete organization config
    await OrganizationConfig.deleteOne({ year });

    // Delete executive year
    const executive = await Executive.findOneAndDelete({ year });

    if (!executive) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Year deleted successfully" });
  } catch (error) {
    console.error("Error deleting year:", error);
    return NextResponse.json(
      { error: "Failed to delete year" },
      { status: 500 }
    );
  }
}
