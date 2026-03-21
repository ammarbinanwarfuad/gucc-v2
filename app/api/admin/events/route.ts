import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/authOptions";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";
import { Certificate } from "@/models/Certificate";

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
      link,
      hasCertificate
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
      hasCertificate: hasCertificate ?? false,
      links: [],
    };

    console.log("Creating event with data:", eventData);
    console.log("otherGuestsStructured being saved:", eventData.otherGuestsStructured);

    const event = await Event.create(eventData);

    // Auto-create Certificate config when hasCertificate is enabled
    if (hasCertificate) {
      await Certificate.findOneAndUpdate(
        { eventSlug: slug },
        {
          $setOnInsert: {
            eventSlug: slug,
            eventTitle: title,
            eventDate: date ? new Date(date) : "",
            organization: organizer || "Green University Computer Club (GUCC)",
            isActive: false,
          },
        },
        { upsert: true, new: true }
      );
    }

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}
