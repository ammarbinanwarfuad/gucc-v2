import { notFound } from "next/navigation";
import { existsSync } from "fs";
import { join } from "path";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import { Position } from "@/models/Position";
import Image from "next/image";
import Link from "next/link";
import {
  Linkedin,
  Github,
  Twitter,
  Facebook,
  Mail,
  ArrowLeft,
  Crown,
  Shield,
  Star,
  Users,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Pick an icon for a position title
function getPositionIcon(position: string) {
  const p = position.toLowerCase();
  if (p.includes("president") || p.includes("chair")) return Crown;
  if (p.includes("secretary") || p.includes("treasurer")) return Briefcase;
  if (p.includes("moderator")) return GraduationCap;
  if (p.includes("executive") || p.includes("coordinator")) return Star;
  if (p.includes("member")) return Users;
  return Shield;
}

export async function generateStaticParams() {
  await dbConnect();
  const persons = await Person.find({ studentId: { $exists: true, $ne: null } })
    .select("studentId")
    .lean();
  return persons.map((p) => ({ studentId: p.studentId }));
}

export default async function ExecutiveProfilePage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  await dbConnect();

  const person = await Person.findOne({ studentId }).lean();
  if (!person) notFound();

  // Positions sorted newest → oldest
  const positions = await Position.find({ personId: person._id })
    .sort({ year: -1, displayOrder: 1 })
    .lean();

  // Stats
  const uniqueYears = [...new Set(positions.map((p) => p.year))].sort();
  const uniqueRoles = [...new Set(positions.map((p) => p.position))];

  const sortedYearsDisplay =
    uniqueYears.length === 0
      ? "—"
      : uniqueYears.length === 1
        ? uniqueYears[0]
        : `${uniqueYears[0]}–${uniqueYears[uniqueYears.length - 1]}`;

  const socialLinks = [
    { icon: Linkedin, url: person.linkedin, label: "LinkedIn", hex: "#0077B5" },
    { icon: Github, url: person.github, label: "GitHub", hex: "#24292f" },
    { icon: Twitter, url: person.twitter, label: "Twitter", hex: "#1DA1F2" },
    { icon: Facebook, url: person.facebook, label: "Facebook", hex: "#1877F2" },
    {
      icon: Mail,
      url: person.mail
        ? person.mail.startsWith("mailto:")
          ? person.mail
          : `mailto:${person.mail}`
        : undefined,
      label: "Email",
      hex: "#EA4335",
    },
  ].filter((l) => l.url);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0d1117] text-gray-900 dark:text-white">
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Back link */}
        <Link
          href="/executives"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Executives
        </Link>
        {/* Profile card */}
        <div className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 p-6">
          <div className="flex flex-col sm:flex-row gap-6 items-start">
            {/* Avatar */}
            {(() => {
              const avatarSrc = person.avatarUrl
                ? person.avatarUrl
                : person.studentId && existsSync(join(process.cwd(), "public", "executives", `${person.studentId}.png`))
                  ? `/executives/${person.studentId}.png`
                  : null;
              return (
                <div className="relative w-28 h-28 flex-shrink-0 rounded-full overflow-hidden ring-4 ring-gray-200 dark:ring-white/10">
                  {avatarSrc ? (
                    <Image
                      src={avatarSrc}
                      alt={person.name}
                      fill
                      className="object-cover"
                      sizes="112px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-600/40 to-purple-600/40">
                      <span className="text-4xl font-bold text-white/80">
                        {person.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Name & meta */}
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold truncate">{person.name}</h2>
              {person.studentId && (
                <p className="text-sm text-gray-500 dark:text-white/40 mt-1">Student ID: {person.studentId}</p>
              )}
              {person.designation && (
                <p className="text-sm text-gray-500 dark:text-white/40 mt-0.5">{person.designation}</p>
              )}

              <div className="flex flex-wrap gap-2 mt-3">
                <Badge
                  className={
                    person.type === "faculty"
                      ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30"
                      : "bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30"
                  }
                  variant="outline"
                >
                  {person.type === "faculty" ? "👨‍🏫 Faculty" : "🎓 Student Executive"}
                </Badge>
                {uniqueYears.length > 0 && (
                  <Badge
                    className="bg-green-500/20 text-green-700 dark:text-green-400 border-green-500/30"
                    variant="outline"
                  >
                    {sortedYearsDisplay}
                  </Badge>
                )}
              </div>

              {/* Social links */}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {socialLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.label}
                        href={link.url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={link.label}
                        className="flex items-center justify-center w-9 h-9 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                        style={{ color: link.hex }}
                      >
                        <Icon className="w-4 h-4" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Bio */}
          {person.bio && (
            <p className="mt-5 pt-5 border-t border-gray-200 dark:border-white/10 text-sm text-gray-600 dark:text-white/50 leading-relaxed">
              {person.bio}
            </p>
          )}
        </div>

        {/* Positions */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Executive Positions</h3>
          {positions.length === 0 ? (
            <div className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 p-8 text-center text-gray-400 dark:text-white/30 text-sm">
              No positions found.
            </div>
          ) : (
            <div className="space-y-3">
              {positions.map((pos) => {
                const Icon = getPositionIcon(pos.position);
                return (
                  <div
                    key={String(pos._id)}
                    className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 px-5 py-4 flex items-center justify-between gap-4 hover:border-gray-300 dark:hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-gray-500 dark:text-white/50" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{pos.position}</p>
                        {pos.divisionLabel && (
                          <p className="text-xs text-gray-500 dark:text-white/40 mt-0.5">{pos.divisionLabel}</p>
                        )}
                      </div>
                    </div>
                    <Link href={`/executives/${pos.year}`} title={`View ${pos.year} executives`} className="flex-shrink-0">
                      <span className="flex items-center gap-1.5 text-sm font-semibold text-green-600 dark:text-green-400 bg-green-500/10 border border-green-500/20 rounded-full px-3 py-1 hover:bg-green-500/20 transition-colors">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 dark:bg-green-400 inline-block" />
                        {pos.year}
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stats row */}
        {positions.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Total Positions Held", value: positions.length },
              { label: "Years Active", value: uniqueYears.length },
              { label: "Different Role Types", value: uniqueRoles.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 p-5 text-center"
              >
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-white/40 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {person.skills && person.skills.length > 0 && (
          <div className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 p-6">
            <h3 className="text-base font-semibold mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {person.skills.map((skill, i) => (
                <Badge
                  key={i}
                  className="bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/60 border-gray-200 dark:border-white/10"
                  variant="outline"
                >
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Achievements */}
        {person.achievements && person.achievements.length > 0 && (
          <div className="bg-white dark:bg-[#161b22] rounded-xl border border-gray-200 dark:border-white/10 p-6">
            <h3 className="text-base font-semibold mb-3">Achievements</h3>
            <ul className="space-y-2">
              {person.achievements.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-white/50">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-400 dark:bg-white/30 flex-shrink-0" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
