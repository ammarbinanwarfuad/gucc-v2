import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../auth/[...nextauth]/route";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";

// PUT update event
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
    console.log("PUT - Received body:", body);
    console.log("PUT - otherGuestsStructured:", body.otherGuestsStructured);
    
    const { 
      title, 
      description, 
      date, 
      time,
      location, 
      bannerUrl,
      category,
      organizer,
      chiefGuest,
      otherGuestsStructured,
      participantsPresent,
      participantsTotal,
      ticketInfo,
      link
    } = body;

    await dbConnect();

    const slug = title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

    const { id } = await params;
    const event = await Event.findByIdAndUpdate(
      id,
      {
        title,
        slug,
        description,
        date: new Date(date),
        time,
        location,
        bannerUrl,
        category,
        organizer,
        chiefGuest,
        otherGuestsStructured: otherGuestsStructured || [],
        participantsPresent: participantsPresent || 0,
        participantsTotal: participantsTotal || 0,
        ticketInfo,
        link,
      },
      { new: true }
    );

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

// DELETE event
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
    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}
