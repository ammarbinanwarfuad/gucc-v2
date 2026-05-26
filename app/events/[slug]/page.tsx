"use client";
import { useParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import Image from "next/image";
import DateIcon from "@/components/svgIcon/Date";
import Time from "@/components/svgIcon/Time";
import Location from "@/components/svgIcon/Location";
import JoinEvent from "@/components/JoinEvent";
import { User, ArrowLeft, Building2 } from "lucide-react";
import { useState, useEffect } from "react";

// Enable dynamic rendering for all slugs
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

interface EventDetails {
  category?: string;
  name?: string;
  title?: string;
  organizer?: string;
  bannerUrl?: string;
  description?: string;
  chiefGuest?: string;
  otherGuestsStructured?: Array<{ designation: string; name: string }>;
  date?: string;
  time?: string;
  location?: string;
  ticketInfo?: string;
  participantsPresent?: number;
  participantsTotal?: number;
  participants?: number;
  link?: string;
  ticket_info?: unknown;
}

export default function EventDetailsPage() {
  const { slug } = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<EventDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchEvent() {
      try {
        console.log("Fetching event with slug:", slug);
        const res = await fetch(`/api/events/${slug}`);
        console.log("Response status:", res.status);

        if (res.ok) {
          const data = await res.json();
          console.log("Event data received:", data);
          setEvent(data);
        } else {
          console.error("Failed to fetch event, status:", res.status);
          setEvent(null);
        }
      } catch (error) {
        console.error("Error fetching event:", error);
        setEvent(null);
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) {
      fetchEvent();
    }
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return notFound();
  }

  // Get guest information
  const chiefGuest = event.chiefGuest || "";
  const otherGuests = event.otherGuestsStructured || [];

  console.log("Chief Guest:", chiefGuest);
  console.log("Other Guests:", otherGuests);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center py-10">
      <div className="max-w-5xl w-full px-6">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 py-2 group"
        >
          <ArrowLeft className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
          <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors duration-200">
            Back to event page
          </span>
        </button>

        {/* Hero Section */}
        <div className="mb-10">
          <div className="mb-4">
            <span className="inline-block px-4 py-1 rounded-full bg-primary text-primary-foreground text-sm font-medium mb-2">
              {event.category}
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-2 max-w-[90%]">
              {event.name}
            </h1>
            <div className="flex items-center">
              <Building2 className="h-5 w-5 mr-2 text-muted-foreground" />
              <p className="text-muted-foreground text-xl font-medium">
                {event.organizer}
              </p>
            </div>
          </div>
          <div className="relative h-[450px] rounded-2xl overflow-hidden shadow-md">
            {event.bannerUrl ? (
              <Image
                src={event.bannerUrl}
                alt={event.name || event.title || "Event banner"}
                fill
                className="w-full h-full object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                <p className="text-muted-foreground text-lg">No banner image</p>
              </div>
            )}
          </div>
        </div>

        {/* Event Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Details */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-card rounded-xl border border-border p-6">
              <h2 className="text-2xl font-semibold text-card-foreground mb-4">
                About the Event
              </h2>
              {event.description && (
                <p className="text-muted-foreground leading-relaxed">
                  {event.description}
                </p>
              )}
            </div>

            {/* Guests Section */}
            <div className="bg-white dark:bg-card rounded-xl border border-border p-6">
              {/* Main Heading with Icon and Underline */}
              <div className="mb-6">
                <div className="flex items-center mb-3">
                  <User className="h-6 w-6 mr-2 text-primary" />
                  <h1 className="text-2xl font-bold text-card-foreground">
                    Honorable Guests
                  </h1>
                </div>
                <div className="h-px bg-border"></div>
              </div>

              <div className="space-y-6">
                {/* Chief Guest - Highlighted Section */}
                {chiefGuest ? (
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg p-5 shadow-md border border-green-200 dark:border-green-800">
                    <h2 className="text-lg font-bold text-green-700 dark:text-green-400 mb-2">
                      Chief Guest
                    </h2>
                    <p className="text-card-foreground font-medium">{chiefGuest}</p>
                  </div>
                ) : null}

                {/* Other Guests Section */}
                {otherGuests && otherGuests.length > 0 ? (
                  <div className="bg-gray-50 dark:bg-gray-900/30 rounded-lg p-5 border border-gray-200 dark:border-gray-800">
                    <h2 className="text-lg font-bold text-card-foreground mb-4">
                      Other Guests
                    </h2>
                    <div className="space-y-4">
                      {otherGuests.map((guest: { designation: string; name: string }, index: number) => (
                        <div key={index} className="border-l-2 border-primary pl-3">
                          <p className="text-sm font-bold text-card-foreground">
                            {guest.designation}
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {guest.name}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {!chiefGuest && (!otherGuests || otherGuests.length === 0) && (
                  <p className="text-sm text-muted-foreground italic">
                    No guest information available for this event.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Event Info Sidebar */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-card rounded-xl border border-border p-6 space-y-4">
              <div className="flex items-center">
                <DateIcon />
                <span className="text-lg text-muted-foreground">{event.date}</span>
              </div>
              <div className="flex items-center">
                <Time />
                <span className="text-lg text-muted-foreground">{event.time}</span>
              </div>
              <div className="flex items-center">
                <Location />
                <span className="text-lg text-muted-foreground">{event.location}</span>
              </div>

              {/* Ticket Price */}
              {event.ticketInfo && (
                <div className="flex items-center">
                  <svg
                    className="h-5 w-5 mr-3 text-muted-foreground flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                    />
                  </svg>
                  <span className="text-lg text-muted-foreground">{event.ticketInfo}</span>
                </div>
              )}

              {/* Participants */}
              <div className="pt-2">
                <h4 className="text-sm font-medium text-card-foreground mb-2">
                  Participants
                </h4>
                <div className="flex items-center gap-3">
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${event.participantsPresent && event.participantsTotal
                          ? (event.participantsPresent / event.participantsTotal) * 100
                          : 80}%`
                      }}
                    />
                  </div>
                  <span className="text-sm font-medium text-card-foreground">
                    {event.participantsPresent || event.participants || 200} / {event.participantsTotal || 250}
                  </span>
                </div>
              </div>

              {/* Facebook Post Link */}
              {event.link && (
                <a
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  View Facebook Post
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Join Event Section */}
        <div className="mt-12 flex justify-center">
          {!event.ticket_info && new Date(event.date || "") > new Date() && (
            <JoinEvent event={event} />
          )}
        </div>
      </div>
    </div>
  );
}
