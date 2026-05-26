import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// Load environment variables FIRST before any other imports
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function seed() {
  // Dynamic imports after dotenv is loaded
  const { dbConnect } = await import("../lib/db/mongoose");
  const { Event } = await import("../models/Event");
  const { Contest } = await import("../models/Contest");
  const { Collaboration } = await import("../models/Collaboration");
  const { FormLink } = await import("../models/FormLink");
  const eventsData = await import("../data/events.json").then(m => m.default);
  const contestsData = await import("../data/contests.json").then(m => m.default);
  try {
    console.log("🌱 Starting database seed...");

    await dbConnect();
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await Event.deleteMany({});
    await Contest.deleteMany({});
    await Collaboration.deleteMany({});
    await FormLink.deleteMany({});
    console.log("✅ Existing data cleared");

    // Seed Events
    console.log("📅 Seeding events...");
    const eventPromises = (eventsData as Array<{ slug?: string; name: string; title?: string; description?: string; date: string; location?: string; banner?: string; image?: string; links?: Array<string | { label: string; url: string }> }>).map((event, index: number) => {
      const baseSlug = (event.slug || event.name).toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
      const uniqueSlug = `${baseSlug}-${index + 1}`;
      const normalizedLinks = (event.links || []).map((link) =>
        typeof link === "string" ? { label: link, url: link } : link
      );

      return Event.create({
        title: event.name || event.title,
        slug: uniqueSlug,
        description: event.description || event.name || "Event description",
        date: new Date(event.date),
        location: event.location || "TBA",
        bannerUrl: event.banner || event.image || "",
        links: normalizedLinks,
      });
    });
    await Promise.all(eventPromises);
    console.log(`✅ Seeded ${eventsData.length} events`);

    // Seed Contests
    console.log("🏆 Seeding contests...");
    const contests = (contestsData as { contests?: Array<{ id?: string | number; title: string; timestamp: string; type: string; teams?: Array<{ name: string; members: string[]; rank?: number | null; achievement?: string }>; contestLink?: string; problemsetLink?: string; standingsLink?: string; editorialLink?: string; practiceLink?: string; }> }).contests || [];
    const contestPromises = contests.map((contest, index: number) => {
      const uniqueSlug = `contest-${contest.id || index + 1}-${Date.now() + index}`;
      const normalizedTeams = (contest.teams || []).map((team) => ({
        name: team.name,
        members: team.members || [],
        rank: typeof team.rank === "number" ? team.rank : undefined,
        achievement: team.achievement || undefined,
      }));

      return Contest.create({
        title: contest.title,
        slug: uniqueSlug,
        timestamp: new Date(contest.timestamp),
        type: contest.type,
        teams: normalizedTeams,
        links: {
          contest: contest.contestLink,
          problemset: contest.problemsetLink,
          standings: contest.standingsLink,
          editorial: contest.editorialLink,
          practice: contest.practiceLink,
        },
      });
    });
    await Promise.all(contestPromises);
    console.log(`✅ Seeded ${contests.length} contests`);

    // Seed Collaborations
    console.log("🤝 Seeding collaborations...");
    const collaborations = [
      { name: "UAP EEE", imageUrl: "/collaborators/uap-eee.png", description: "Collaboration with UAP EEE Club", order: 1 },
      { name: "AUST PIC", imageUrl: "/collaborators/aust-pic.jpg", description: "Partnership with AUST Programming & Informatics Club", order: 2 },
      { name: "IIEC-IUBAT", imageUrl: "/collaborators/iiec-iubat.jpg", description: "Joint initiatives with IIEC-IUBAT", order: 3 },
      { name: "HackCSB", imageUrl: "/collaborators/hack-csb.png", description: "Collaboration with HackCSB", order: 4 },
      { name: "AUST RPC", imageUrl: "/collaborators/aust-rpc.jpg", description: "Partnership with AUST Robotics & Programming Club", order: 5 },
    ];
    await Collaboration.insertMany(collaborations);
    console.log(`✅ Seeded ${collaborations.length} collaborations`);

    // Seed Form Links (if forms.json exists)
    const formsPath = path.join(process.cwd(), "data", "forms.json");
    if (fs.existsSync(formsPath)) {
      console.log("📝 Seeding form links...");
      const formsData = JSON.parse(fs.readFileSync(formsPath, "utf-8"));
      const formPromises = formsData.map((form: { title: string; slug: string; url: string }) => {
        return FormLink.create({
          title: form.title,
          slug: form.slug,
          url: form.url,
        });
      });
      await Promise.all(formPromises);
      console.log(`✅ Seeded ${formsData.length} form links`);
    }

    console.log("🎉 Database seed completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seed();
