import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Position } from "@/models/Position";
import { Person } from "@/models/Person";

// GET /api/admin/positions - List positions with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const year = searchParams.get("year");
    const divisionKey = searchParams.get("divisionKey");
    const personId = searchParams.get("personId");
    const position = searchParams.get("position");

    // Build query
    const query: Record<string, unknown> = {};

    if (year) query.year = year;
    if (divisionKey) query.divisionKey = divisionKey;
    if (personId) query.personId = personId;
    if (position) query.position = position;

    const positions = await Position.find(query)
      .populate("personId")
      .sort({ year: -1, displayOrder: 1 });

    return NextResponse.json({ positions });
  } catch (error) {
    console.error("Error fetching positions:", error);
    return NextResponse.json(
      { error: "Failed to fetch positions" },
      { status: 500 }
    );
  }
}

// POST /api/admin/positions - Create a new position
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();

    // Validate required fields
    if (!body.personId || !body.year || !body.position) {
      return NextResponse.json(
        { error: "personId, year, and position are required" },
        { status: 400 }
      );
    }

    // Verify person exists
    const person = await Person.findById(body.personId);
    if (!person) {
      return NextResponse.json(
        { error: "Person not found" },
        { status: 404 }
      );
    }

    // Check for duplicate position
    const existing = await Position.findOne({
      personId: body.personId,
      year: body.year,
      divisionKey: body.divisionKey || null,
      position: body.position
    });

    if (existing) {
      return NextResponse.json(
        { error: "This person already holds this position in this year/division" },
        { status: 409 }
      );
    }

    const positionDoc = (await Position.create(body)) as unknown as { _id: unknown };
    const populatedPosition = await Position.findById(positionDoc._id).populate("personId");

    return NextResponse.json(populatedPosition, { status: 201 });
  } catch (error) {
    console.error("Error creating position:", error);
    return NextResponse.json(
      { error: "Failed to create position" },
      { status: 500 }
    );
  }
}
