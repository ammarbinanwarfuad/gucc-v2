import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";

// Enable dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    console.log("Fetching event with slug:", slug);
    await dbConnect();
    
    const event = await Event.findOne({ slug }).lean();
    console.log("Event found:", event ? "Yes" : "No");
    
    if (event) {
      console.log("Event title:", event.title);
      console.log("Event slug in DB:", event.slug);
      console.log("chiefGuest from DB:", event.chiefGuest);
      console.log("otherGuestsStructured from DB:", event.otherGuestsStructured);
      console.log("Full event object:", JSON.stringify(event, null, 2));
    }
    
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    
    // Transform to match the detail page expected format
    const eventData = {
      _id: event._id.toString(),
      name: event.title,
      title: event.title,
      slug: event.slug,
      date: event.date.toISOString().split('T')[0],
      time: event.time || "TBA",
      location: event.location || "TBA",
      description: event.description,
      category: event.category || "Event",
      organizer: event.organizer || "Green University Computer Club",
      chiefGuest: event.chiefGuest || "",
      otherGuestsStructured: event.otherGuestsStructured || [],
      otherGuests: event.otherGuests || "", // Keep for backward compatibility
      guest: event.guest || "", // Keep for backward compatibility
      participantsPresent: event.participantsPresent || 0,
      participantsTotal: event.participantsTotal || 0,
      ticket_info: event.ticketInfo || "",
      ticketInfo: event.ticketInfo || "",
      link: event.link || "",
      bannerUrl: event.bannerUrl || "",
    };
    
    console.log("Returning eventData to frontend:");
    console.log("chiefGuest:", eventData.chiefGuest);
    console.log("otherGuestsStructured:", eventData.otherGuestsStructured);
    
    return NextResponse.json(eventData);
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}
