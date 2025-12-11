import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";

// GET all events
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const events = await Event.find({}).sort({ date: -1 });
    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// POST create new event
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    console.log("Received body:", body);
    console.log("otherGuestsStructured:", body.otherGuestsStructured);
    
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

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]+/g, "");

    const eventData = {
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
      links: [],
    };
    
    console.log("Creating event with data:", eventData);
    console.log("otherGuestsStructured being saved:", eventData.otherGuestsStructured);

    const event = await Event.create(eventData);

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
