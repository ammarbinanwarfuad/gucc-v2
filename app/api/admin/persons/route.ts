import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import "@/models/Position"; // ensure Position collection is registered

// GET /api/admin/persons - List all persons with latestYear + years from positions
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const type = searchParams.get("type");
    const isActive = searchParams.get("isActive");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    // Build match query
    const query: Record<string, unknown> = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { studentId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }
    if (type) query.type = type;
    if (isActive !== null && isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    const total = await Person.countDocuments(query);

    // Aggregate to include latestYear and all unique years from Position collection
    const persons = await Person.aggregate([
      { $match: query },
      {
        $lookup: {
          from: "positions",
          let: { pid: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$personId", "$$pid"] } } },
            { $project: { year: 1, _id: 0 } }
          ],
          as: "_pos"
        }
      },
      {
        $addFields: {
          _years: { $map: { input: "$_pos", as: "p", in: "$$p.year" } }
        }
      },
      {
        $addFields: {
          latestYear: { $max: "$_years" },
          years: { $setUnion: ["$_years"] }
        }
      },
      { $project: { _pos: 0, _years: 0 } },
      { $sort: { createdAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit }
    ]);

    return NextResponse.json({
      persons,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching persons:", error);
    return NextResponse.json(
      { error: "Failed to fetch persons" },
      { status: 500 }
    );
  }
}

// POST /api/admin/persons - Create a new person
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const body = await request.json();

    // Validate required fields
    if (!body.name || !body.type) {
      return NextResponse.json(
        { error: "Name and type are required" },
        { status: 400 }
      );
    }

    // Check for duplicates
    if (body.studentId) {
      const existing = await Person.findOne({ studentId: body.studentId });
      if (existing) {
        return NextResponse.json(
          { error: "Person with this student ID already exists" },
          { status: 409 }
        );
      }
    }

    if (body.email) {
      const existing = await Person.findOne({ email: body.email });
      if (existing) {
        return NextResponse.json(
          { error: "Person with this email already exists" },
          { status: 409 }
        );
      }
    }

    const person = await Person.create(body);

    return NextResponse.json(person, { status: 201 });
  } catch (error) {
    console.error("Error creating person:", error);
    return NextResponse.json(
      { error: "Failed to create person" },
      { status: 500 }
    );
  }
}
