/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  BookOpen,
  Building2,
  Camera,
  Code2,
  Crown,
  GraduationCap,
  UserCog,
  Users,
  User,
  Trophy,
  HandCoins,
  FileText,
  ClipboardList,
  Share2,
  Palette,
  Linkedin,
  Github,
  Twitter,
  Facebook,
  Mail,
} from "lucide-react";
import type { Executive } from "@/app/executives/util";

export function ExecutiveCard({
  executive,
}: {
  executive: Executive;
}) {
  const router = useRouter();
  const imageRef = useRef<HTMLDivElement>(null);

  const position = executive.avatarPosition || { x: 0, y: 0 };
  const scale = executive.avatarScale || 1;

  const handleCardClick = (e: React.MouseEvent) => {
    if (executive.studentId && executive.studentId.length === 9) {
      const target = e.target as HTMLElement;
      if (target.closest('a') || target.closest('button')) return;
      router.push(`/executives/profile/${executive.studentId}`);
    }
  };

  // Card Hover Effect for Social Media Icons
  const hasSocialLinks = executive.linkedin || executive.github || executive.facebook || executive.twitter || executive.mail;

  return (
    <div className="relative group">
      {/* Executive Card */}
      <Card
        className={`overflow-hidden min-h-[7.5rem] h-auto relative hover:shadow-lg transition-shadow duration-300 ${executive.studentId && executive.studentId.length === 9
          ? 'cursor-pointer hover:shadow-xl'
          : ''
          }`}
        onClick={handleCardClick}
      >
        <div className="relative">
          <CardHeader className="flex flex-row items-center gap-4 relative">
            {/* Avatar */}
            <div
              ref={imageRef}
              className="absolute -right-8 -top-4 w-40 h-40 opacity-100 transition-opacity"
              style={{
                transform: `translate(${position.x}px, ${position.y}px)`,
              }}
            >
              {executive.avatarUrl && (
                <Image
                  src={executive.avatarUrl}
                  alt={executive.name}
                  width={160}
                  height={160}
                  className="object-contain"
                  style={{ transform: `scale(${scale})`, transformOrigin: "center bottom" }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              )}

              {!executive.avatarUrl && executive.studentId && (
                <Image
                  src={`/executives/${executive.studentId}.png`}
                  alt={executive.name}
                  width={160}
                  height={160}
                  className="object-contain"
                  style={{ transform: `scale(${scale})`, transformOrigin: "center bottom" }}
                  unoptimized
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              )}
            </div>

            {/* Name & Role */}
            <div className="relative z-10 max-w-[calc(100%-80px)] pr-4">
              <CardTitle className="text-lg flex items-center gap-2">
                {getRoleIcon(executive.position)}
                <span className="line-clamp-2 overflow-hidden text-ellipsis">
                  {executive.name}
                </span>
              </CardTitle>
              <CardDescription className="line-clamp-1 overflow-hidden text-ellipsis">
                {getRoleName(executive.position)}
              </CardDescription>
            </div>
          </CardHeader>
        </div>

      </Card>

      {/* Social Media Links - Enhanced for Dark Mode */}
      {hasSocialLinks && (
        <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-card/95 backdrop-blur-sm border border-border/50 px-3 py-2 rounded-full flex space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-lg hover:shadow-xl transform group-hover:scale-105 z-10">
          {executive.linkedin && (
            <a
              href={executive.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-full hover:bg-accent transition-all duration-200 group/link hover:scale-110"
              title="LinkedIn Profile"
              aria-label={`${executive.name}'s LinkedIn Profile`}
            >
              <Linkedin className="h-3.5 w-3.5 text-muted-foreground group-hover/link:text-[#0077b5] transition-colors" />
            </a>
          )}
          {executive.github && (
            <a
              href={executive.github}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-full hover:bg-accent transition-all duration-200 group/link hover:scale-110"
              title="GitHub Profile"
              aria-label={`${executive.name}'s GitHub Profile`}
            >
              <Github className="h-3.5 w-3.5 text-muted-foreground group-hover/link:text-[#333] dark:group-hover/link:text-[#f0f6fc] transition-colors" />
            </a>
          )}
          {executive.facebook && (
            <a
              href={executive.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-full hover:bg-accent transition-all duration-200 group/link hover:scale-110"
              title="Facebook Profile"
              aria-label={`${executive.name}'s Facebook Profile`}
            >
              <Facebook className="h-3.5 w-3.5 text-muted-foreground group-hover/link:text-[#1877f2] transition-colors" />
            </a>
          )}
          {executive.twitter && (
            <a
              href={executive.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-full hover:bg-accent transition-all duration-200 group/link hover:scale-110"
              title="Twitter/X Profile"
              aria-label={`${executive.name}'s Twitter/X Profile`}
            >
              <Twitter className="h-3.5 w-3.5 text-muted-foreground group-hover/link:text-[#1da1f2] transition-colors" />
            </a>
          )}
          {executive.mail && (
            <a
              href={`mailto:${executive.mail}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-full hover:bg-accent transition-all duration-200 group/link hover:scale-110"
              title="Send Email"
              aria-label={`Send email to ${executive.name}`}
            >
              <Mail className="h-3.5 w-3.5 text-muted-foreground group-hover/link:text-primary transition-colors" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function AdminPanel(_props: { year: string }) {
  // Moved to admin panel — no-op on public page
  return null;
}

export function CampusTabs({ year: _year, yearData }: { year: string; yearData: { facultyMembers: unknown[]; studentExecutives: unknown[];[key: string]: unknown } }) {

  if (yearData?.campuses) {
    // Fully dynamic — derive tabs from actual division keys in the data
    // Object.entries preserves insertion order; page.tsx inserts divisions in orgConfig order
    const campusEntries = Object.entries(
      yearData.campuses as Record<string, { label?: string; facultyMembers: unknown[]; studentExecutives: unknown[] }>
    );
    const defaultTab = campusEntries[0]?.[0] ?? "";

    return (
      <Tabs defaultValue={defaultTab} className="mt-8">
        <div className="flex justify-center mb-8">
          <TabsList>
            {campusEntries.map(([key, data]) => (
              <TabsTrigger key={key} value={key}>
                {data.label ?? key}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {campusEntries.map(([key, data]) => (
          <TabsContent key={key} value={key}>
            {renderCampusContent(data as Record<string, unknown>)}
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  if (yearData?.wings) {
    // Fully dynamic — derive tabs from actual wing keys in the data
    const wingsEntries = Object.entries(
      yearData.wings as Record<string, { label?: string; facultyMembers: unknown[]; studentExecutives: unknown[] }>
    );
    const defaultTab = wingsEntries[0]?.[0] ?? "";

    return (
      <Tabs defaultValue={defaultTab} className="mt-8">
        <div className="flex justify-center mb-8">
          <TabsList>
            {wingsEntries.map(([key, data]) => (
              <TabsTrigger key={key} value={key}>
                {data.label ?? key.toUpperCase()}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {wingsEntries.map(([key, data]) => (
          <TabsContent key={key} value={key}>
            {renderCampusContent(data as Record<string, unknown>)}
          </TabsContent>
        ))}
      </Tabs>
    );
  }

  // For years without campus or wings structure, use the simple format
  return (
    <>
      {yearData.facultyMembers.length > 0 && (
        <section className="mb-12">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            Faculty Advisors
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {((yearData as Record<string, unknown>).facultyMembers as unknown[]).map((faculty, index: number) => (
              <ExecutiveCard
                key={index}
                executive={faculty as Executive}
              />
            ))}
          </div>
        </section>
      )}

      {yearData.studentExecutives.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Student Executives
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {((yearData as Record<string, unknown>).studentExecutives as unknown[]).map((executive, index: number) => (
              <ExecutiveCard
                key={index}
                executive={executive as Executive}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function renderCampusContent(campus: Record<string, unknown> | undefined | null) {
  if (!campus) return null;
  return (
    <>
      <section className="mb-12">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          Faculty Advisors
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {((campus as Record<string, unknown>).facultyMembers as unknown[]).map((faculty, index: number) => (
            <ExecutiveCard
              key={index}
              executive={faculty as Executive}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          Student Executives
        </h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {((campus as Record<string, unknown>).studentExecutives as unknown[]).map((executive, index: number) => (
            <ExecutiveCard
              key={index}
              executive={executive as Executive}
            />
          ))}
        </div>
      </section>
    </>
  );
}

export function getRoleIcon(position: string) {
  const positionLower = position.toLowerCase();
  if (positionLower.includes("moderator"))
    return <GraduationCap className="h-5 w-5 text-primary" />;
  if (positionLower.includes("president"))
    return <Crown className="h-5 w-5 text-primary" />;
  if (positionLower.includes("general"))
    return <UserCog className="h-5 w-5 text-primary" />;
  if (positionLower.includes("treasurer"))
    return <HandCoins className="h-5 w-5 text-primary" />;
  if (positionLower.includes("programming"))
    return <Code2 className="h-5 w-5 text-primary" />;
  if (positionLower.includes("information"))
    return <FileText className="h-5 w-5 text-primary" />;
  if (positionLower.includes("organizing") || positionLower.includes("event"))
    return <ClipboardList className="h-5 w-5 text-primary" />;
  if (positionLower.includes("cultural"))
    return <Palette className="h-5 w-5 text-primary" />;
  if (positionLower.includes("publication"))
    return <BookOpen className="h-5 w-5 text-primary" />;
  if (positionLower.includes("outreach"))
    return <Share2 className="h-5 w-5 text-primary" />;
  if (positionLower.includes("sports"))
    return <Trophy className="h-5 w-5 text-primary" />;
  if (positionLower.includes("member"))
    return <User className="h-5 w-5 text-primary" />;
  if (
    positionLower.includes("cultural") ||
    positionLower.includes("media") ||
    positionLower.includes("photo")
  )
    return <Camera className="h-5 w-5 text-primary" />;
  if (positionLower.includes("academic"))
    return <BookOpen className="h-5 w-5 text-primary" />;
  if (positionLower.includes("admin"))
    return <Building2 className="h-5 w-5 text-primary" />;

  return <UserCog className="h-5 w-5 text-primary" />;
}

export function getRoleName(position: string) {

  // For presentation purposes, capitalize first letter of each word
  return position
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

// New component for displaying executive profiles
export function ExecutiveProfile({ executives }: { executives: import("@/app/executives/util").ExecutiveWithYear[] }) {

  const sortedExecutives = executives.sort((a, b) => {
    // Sort by year descending (most recent first)
    return parseInt(b.year) - parseInt(a.year);
  });

  return (
    <div className="container py-4 md:py-8">
      {/* Header with executive's main info */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            {sortedExecutives[0].avatarUrl ? (
              <Image
                src={sortedExecutives[0].avatarUrl}
                alt={sortedExecutives[0].name}
                width={120}
                height={120}
                className="rounded-full object-cover border-4 border-primary/20"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            ) : sortedExecutives[0].studentId ? (
              <Image
                src={`/executives/${sortedExecutives[0].studentId}.png`}
                alt={sortedExecutives[0].name}
                width={120}
                height={120}
                className="rounded-full object-cover border-4 border-primary/20"
                unoptimized
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            ) : (
              <div className="w-30 h-30 bg-muted rounded-full flex items-center justify-center border-4 border-primary/20">
                <User className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-2">{sortedExecutives[0].name}</h1>
            <p className="text-xl text-muted-foreground mb-2">
              Student ID: {sortedExecutives[0].studentId}
            </p>

            {/* Social Media Links */}
            <div className="flex gap-3">
              {sortedExecutives[0].linkedin && (
                <a
                  href={sortedExecutives[0].linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {sortedExecutives[0].github && (
                <a
                  href={sortedExecutives[0].github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-800 hover:text-gray-600 transition-colors"
                >
                  <Github className="h-5 w-5" />
                </a>
              )}
              {sortedExecutives[0].facebook && (
                <a
                  href={sortedExecutives[0].facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 transition-colors"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {sortedExecutives[0].twitter && (
                <a
                  href={sortedExecutives[0].twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-600 transition-colors"
                >
                  <Twitter className="h-5 w-5" />
                </a>
              )}
              {sortedExecutives[0].mail && (
                <a
                  href={sortedExecutives[0].mail}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  <Mail className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Executive Positions Timeline */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold mb-4">Executive Positions</h2>

        {sortedExecutives.map((executive, index) => (
          <Card key={`${executive.year}-${index}`} className="relative">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl flex items-center gap-2 mb-2">
                    {getRoleIcon(executive.position)}
                    {executive.position}
                  </CardTitle>
                  <CardDescription className="text-lg">
                    <span className="font-semibold">Year:</span> {executive.year}
                    {executive.campus && (
                      <span className="ml-4">
                        <span className="font-semibold">Campus:</span> {executive.campus}
                      </span>
                    )}
                  </CardDescription>
                </div>

                {/* Timeline indicator */}
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-primary rounded-full"></div>
                  <span className="text-sm font-medium">{executive.year}</span>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Statistics */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{executives.length}</CardTitle>
            <CardDescription>Total Positions Held</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {Math.max(...executives.map(e => parseInt(e.year))) - Math.min(...executives.map(e => parseInt(e.year))) + 1}
            </CardTitle>
            <CardDescription>Years Active</CardDescription>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">
              {new Set(executives.map(e => e.position.split(' ')[0])).size}
            </CardTitle>
            <CardDescription>Different Role Types</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
} 