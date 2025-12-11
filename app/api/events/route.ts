import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";

export const revalidate = 0; // No cache - always fetch fresh data

export async function GET() {
  try {
    await dbConnect();
    
    const allEvents = await Event.find({}).sort({ date: -1 }).lean();
    
    // Transform to match EventCard expected format
    const eventsData = allEvents.map((event, index) => ({
      _id: event._id.toString(),
      sl: index + 1,
      name: event.title,
      slug: event.slug,
      date: event.date.toISOString().split('T')[0],
      time: event.time || "TBA",
      location: event.location || "TBA",
      participantsPresent: event.participantsPresent || 0,
      participantsTotal: event.participantsTotal || 0,
      participants: event.participantsPresent || 0,
      chiefGuest: event.chiefGuest || "",
      otherGuestsStructured: event.otherGuestsStructured || [],
      guest: event.guest || "",
      year: new Date(event.date).getFullYear(),
      organizer: event.organizer || "GUCC",
      category: event.category || "General",
      banner: event.bannerUrl || "",
      bannerUrl: event.bannerUrl || "",
      description: event.description,
      ticketInfo: event.ticketInfo || "",
      link: event.link || "",
    }));
    
    return NextResponse.json(eventsData);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}
