import PohelaBoishakhGreeting from "@/components/PohelaBoishakhGreeting";
import { HeroSection } from "@/components/hero";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Award, BookOpen, CalendarDays, Users } from "lucide-react";
import Link from "next/link";
import { AnimatedStat } from "./component";
import { CollaborationScroll } from "./components/collaboration-scroll";
import { EventCard } from "./events/components";
import { dbConnect } from "@/lib/db/mongoose";
import { Event } from "@/models/Event";
import { Message } from "@/models/Message";

export const revalidate = 3600; // Revalidate every hour

export default async function Home() {
  await dbConnect();
  
  // Fetch events and messages from MongoDB
  const [allEvents, messages] = await Promise.all([
    Event.find({}).sort({ date: -1 }).lean(),
    Message.find({ isActive: true }).sort({ priority: -1, createdAt: -1 }).limit(6).lean(),
  ]);
  
  // Convert MongoDB events to match the format expected by EventCard component
  const eventsData = allEvents.map((event, index) => ({
    sl: index + 1,
    name: event.title,
    date: event.date.toISOString().split('T')[0],
    time: "TBA",
    location: event.location || "TBA",
    participants: 0,
    guest: "",
    year: new Date(event.date).getFullYear(),
    organizer: "GUCC",
    category: "General",
    banner: event.bannerUrl || "",
    description: event.description,
  }));
  return (
    <div className="flex flex-col min-h-screen">
      {new Date().getMonth() === 3 && new Date().getDate() === 14 && (
        <PohelaBoishakhGreeting />
      )}
      {/* Hero Section */}
      <HeroSection />

      {/* About Section */}
      <section className="w-full py-16 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div className="space-y-6">
              <div className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium">
                About Us
              </div>
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl lg:text-5xl">
                Who We Are
              </h2>
              <div className="space-y-4 text-muted-foreground md:text-lg">
                <p>
                  Welcome to the Green University Computer Club (GUCC), a
                  dynamic and student-driven non-profit and non-political
                  organization operating in collaboration with the Department of
                  Computer Science and Engineering (CSE) at the esteemed Green
                  University of Bangladesh. As the flagship club of the
                  university, GUCC boasts a thriving community of over 7000+
                  members.
                </p>
                <p>
                  Our primary objective is to empower and guide students within
                  the Department of CSE on their journey to carve out successful
                  careers in the ever-evolving realms of modern computer science
                  and engineering. Under the vigilant supervision of the
                  department, GUCC serves as a catalyst for excellence,
                  fostering development and leadership among its members.
                </p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold">Our Vision</h3>
                <p className="text-muted-foreground md:text-lg">
                  The vision of the Green University Computer Club is to
                  increase the leadership and develop the professional skills of
                  the CSE students of the Green University of Bangladesh.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <Card className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center">
                      <Users className="h-5 w-5 mr-2 text-primary" />
                      Community
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Building a vibrant community of tech enthusiasts
                    </p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center">
                      <Award className="h-5 w-5 mr-2 text-primary" />
                      Excellence
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Striving for excellence in all our endeavors
                    </p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center">
                      <BookOpen className="h-5 w-5 mr-2 text-primary" />
                      Learning
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Promoting continuous learning and growth
                    </p>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center">
                      <CalendarDays className="h-5 w-5 mr-2 text-primary" />
                      Events
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Organizing impactful events and workshops
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="w-full py-16 md:py-24 lg:py-32 bg-gradient-to-b from-background to-primary/5">
        <div className="container px-4 md:px-6">
          <div className="text-center space-y-6">
            <h2 className="text-3xl font-bold tracking-tighter md:text-4xl lg:text-5xl">
              GUCC in Numbers
            </h2>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
              Our impact in the university and beyond
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-16">
            <div className="text-center p-6 rounded-lg bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-colors duration-300">
              <AnimatedStat
                end={7000}
                suffix="+"
                className="text-4xl md:text-5xl font-bold text-primary"
              />
              <div className="text-sm text-muted-foreground mt-3">Members</div>
            </div>
            <div className="text-center p-6 rounded-lg bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-colors duration-300">
              <AnimatedStat
                end={50}
                suffix="+"
                className="text-4xl md:text-5xl font-bold text-primary"
              />
              <div className="text-sm text-muted-foreground mt-3">
                Events Per Year
              </div>
            </div>
            <div className="text-center p-6 rounded-lg bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-colors duration-300">
              <AnimatedStat
                end={20}
                suffix="+"
                className="text-4xl md:text-5xl font-bold text-primary"
              />
              <div className="text-sm text-muted-foreground mt-3">
                Workshops
              </div>
            </div>
            <div className="text-center p-6 rounded-lg bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-colors duration-300">
              <AnimatedStat
                end={10}
                suffix="+"
                className="text-4xl md:text-5xl font-bold text-primary"
              />
              <div className="text-sm text-muted-foreground mt-3">
                Years of Excellence
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Messages from Our Chairperson Section - Dynamic */}
      {messages.filter((m: any) => m.authorRole === 'chairperson').length > 0 && (
        <section className="w-full py-12 md:py-16 lg:py-20">
          <div className="container px-4 md:px-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl lg:text-5xl">
                Messages from Our Chairperson
              </h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                A message from the Chairperson of the Department of CSE
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-6 mt-10">
              {messages
                .filter((message: any) => message.authorRole === 'chairperson')
                .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0))
                .map((message: any) => {
                  const initials = message.authorName
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);
                  
                  return (
                    <Card key={message._id.toString()} className="hover:shadow-lg transition-shadow duration-300 border-primary/10 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] max-w-md">
                      <CardContent className="pt-8 pb-6 px-6">
                        <div className="flex flex-col items-center text-center w-full">
                          <Avatar className="w-24 h-24 border-4 border-primary/10 shadow-md">
                            {message.authorImageUrl ? (
                              <AvatarImage src={message.authorImageUrl} alt={message.authorName} className="object-cover" />
                            ) : null}
                            <AvatarFallback className="text-xl">{initials}</AvatarFallback>
                          </Avatar>
                          <h3 className="font-bold text-xl mt-5">{message.authorName}</h3>
                          <p className="text-sm text-muted-foreground mt-1">Chairperson, Department of CSE</p>
                          <blockquote className="text-sm italic leading-relaxed mt-4" style={{ color: '#64748b' }}>
                            "{message.content}"
                          </blockquote>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      {/* Messages from Our Moderators Section - Dynamic */}
      {messages.filter((m: any) => m.authorRole === 'moderator').length > 0 && (
        <section className="w-full py-12 md:py-16 lg:py-20">
          <div className="container px-4 md:px-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl lg:text-5xl">
                Messages from Our Moderators
              </h2>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg">
                Inspiring messages from our faculty moderators who guide and shape our journey
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-6 mt-10">
              {messages
                .filter((message: any) => message.authorRole === 'moderator')
                .sort((a: any, b: any) => (a.priority || 0) - (b.priority || 0))
                .map((message: any) => {
                  const initials = message.authorName
                    .split(' ')
                    .map((n: string) => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2);
                  
                  return (
                    <Card key={message._id.toString()} className="hover:shadow-lg transition-shadow duration-300 border-primary/10 w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] max-w-md">
                      <CardContent className="pt-8 pb-6 px-6">
                        <div className="flex flex-col items-center text-center w-full">
                          <Avatar className="w-24 h-24 border-4 border-primary/10 shadow-md">
                            {message.authorImageUrl ? (
                              <AvatarImage src={message.authorImageUrl} alt={message.authorName} className="object-cover" />
                            ) : null}
                            <AvatarFallback className="text-xl">{initials}</AvatarFallback>
                          </Avatar>
                          <h3 className="font-bold text-xl mt-5">{message.authorName}</h3>
                          <p className="text-sm text-muted-foreground mt-1">Assistant Professor & Moderator, GUCC</p>
                          <blockquote className="text-sm italic leading-relaxed mt-4" style={{ color: '#64748b' }}>
                            "{message.content}"
                          </blockquote>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        </section>
      )}

      {/* Club Collaborations Scroll Section */}
      <CollaborationScroll />

      {/* Featured Events Section */}
      <section className="w-full">
        <div className="container px-6">
          <div className="flex flex-col items-center justify-center space-y-6 text-center">
            <div className="space-y-4">
              <h2 className="text-3xl mt-12 font-bold tracking-tighter md:text-4xl lg:text-5xl">
                Recent and Upcoming Events
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12">
            {eventsData
              .sort(
                (a, b) =>
                  new Date(b.date).getTime() - new Date(a.date).getTime()
              )
              .slice(0, 6)
              .map((event, index) => (
                <EventCard key={index} event={event} index={index} />
              ))}
          </div>
        </div>
      </section>

      <div className="flex justify-center m-12">
        <Button
          asChild
          variant="outline"
          className="border-primary/20 hover:bg-primary/10"
        >
          <Link href="/events">View All Events</Link>
        </Button>
      </div>
    </div>
  );
}
