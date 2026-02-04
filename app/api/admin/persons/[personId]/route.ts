import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import { Position } from "@/models/Position";
import cloudinary from "@/lib/cloudinary/config";

// GET /api/admin/persons/[personId] - Get a specific person
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ personId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { personId } = await params;

    const person = await Person.findById(personId);

    if (!person) {
      return NextResponse.json({ error: "Person not found" }, { status: 404 });
    }

    // Also get all positions for this person
    const positions = await Position.find({ personId })
      .sort({ year: -1 });

    return NextResponse.json({ person, positions });
  } catch (error) {
    console.error("Error fetching person:", error);
    return NextResponse.json(
      { error: "Failed to fetch person" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/persons/[personId] - Update a person
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ personId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !["superadmin", "moderator"].includes(session.user.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { personId } = await params;
    const body = await request.json();

    // Check if person exists
    const existingPerson = await Person.findById(personId);
    if (!existingPerson) {
      return NextResponse.json({ error: "Person not found" }, { status: 404 });
    }

    // Check for duplicate studentId or email if they're being changed
    if (body.studentId && body.studentId !== existingPerson.studentId) {
      const duplicate = await Person.findOne({ studentId: body.studentId });
      if (duplicate) {
        return NextResponse.json(
          { error: "Person with this student ID already exists" },
          { status: 409 }
        );
      }
    }

    if (body.email && body.email !== existingPerson.email) {
      const duplicate = await Person.findOne({ email: body.email });
      if (duplicate) {
        return NextResponse.json(
          { error: "Person with this email already exists" },
          { status: 409 }
        );
      }
    }

    const person = await Person.findByIdAndUpdate(
      personId,
      { $set: body },
      { new: true, runValidators: true }
    );

    return NextResponse.json(person);
  } catch (error) {
    console.error("Error updating person:", error);
    return NextResponse.json(
      { error: "Failed to update person" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/persons/[personId] - Delete a person
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ personId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== "superadmin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const { personId } = await params;

    const person = await Person.findById(personId);

    if (!person) {
      return NextResponse.json({ error: "Person not found" }, { status: 404 });
    }

    // Delete avatar from Cloudinary if exists
    if (person.avatarPublicId) {
      try {
        await cloudinary.uploader.destroy(person.avatarPublicId);
      } catch (error) {
        console.error("Error deleting image from Cloudinary:", error);
      }
    }

    // Delete all positions associated with this person
    await Position.deleteMany({ personId });

    // Delete the person
    await Person.findByIdAndDelete(personId);

    return NextResponse.json({ message: "Person deleted successfully" });
  } catch (error) {
    console.error("Error deleting person:", error);
    return NextResponse.json(
      { error: "Failed to delete person" },
      { status: 500 }
    );
  }
}
