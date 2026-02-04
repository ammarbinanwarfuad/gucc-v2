import { notFound } from "next/navigation";
import { dbConnect } from "@/lib/db/mongoose";
import { Person } from "@/models/Person";
import { Position } from "@/models/Position";
import Image from "next/image";
import Link from "next/link";
import { Linkedin, Github, Twitter, Facebook, Mail, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export async function generateStaticParams() {
  await dbConnect();
  
  const persons = await Person.find({ studentId: { $exists: true, $ne: null } })
    .select("studentId")
    .lean();
  
  return persons.map((person) => ({
    studentId: person.studentId,
  }));
}

export default async function ExecutiveProfilePage({ 
  params 
}: { 
  params: Promise<{ studentId: string }> 
}) {
  const { studentId } = await params;
  
  await dbConnect();
  
  // Get person by student ID
  const person = await Person.findOne({ studentId }).lean();
  
  if (!person) {
    notFound();
  }
  
  // Get all positions for this person
  const positions = await Position.find({ personId: person._id })
    .sort({ year: -1 })
    .lean();
  
  const socialLinks = [
    { icon: Linkedin, url: person.linkedin, label: "LinkedIn", color: "text-blue-600" },
    { icon: Github, url: person.github, label: "GitHub", color: "text-gray-800" },
    { icon: Twitter, url: person.twitter, label: "Twitter", color: "text-sky-500" },
    { icon: Facebook, url: person.facebook, label: "Facebook", color: "text-blue-700" },
    { icon: Mail, url: person.mail ? `mailto:${person.mail}` : undefined, label: "Email", color: "text-red-600" },
  ].filter(link => link.url);

  return (
    <div className="container py-8 max-w-4xl">
      {/* Back Button */}
      <Link 
        href="/executives" 
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Executives
      </Link>

      {/* Profile Header */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div className="relative w-48 h-48 rounded-lg overflow-hidden bg-muted">
                {person.avatarUrl ? (
                  <Image
                    src={person.avatarUrl}
                    alt={person.name}
                    fill
                    className="object-cover"
                    sizes="192px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                    <span className="text-7xl font-bold text-primary/30">
                      {person.name.charAt(0)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{person.name}</h1>
                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge variant={person.type === "student" ? "default" : "secondary"}>
                    {person.type === "student" ? "Student" : "Faculty"}
                  </Badge>
                  {person.isActive && <Badge variant="outline">Active</Badge>}
                </div>
                {person.studentId && (
                  <p className="text-sm text-muted-foreground">Student ID: {person.studentId}</p>
                )}
                {person.designation && (
                  <p className="text-sm text-muted-foreground">{person.designation}</p>
                )}
                {person.contact && (
                  <p className="text-sm text-muted-foreground">Contact: {person.contact}</p>
                )}
              </div>

              {/* Social Links */}
              {socialLinks.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {socialLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.url}
                        href={link.url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted transition-colors ${link.color}`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Bio */}
              {person.bio && (
                <div className="pt-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">{person.bio}</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Career Timeline */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Career Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {positions.length > 0 ? (
            <div className="space-y-4">
              {positions.map((position) => (
                <div 
                  key={position._id.toString()} 
                  className="flex gap-4 pb-4 border-b last:border-0 last:pb-0"
                >
                  <div className="flex-shrink-0 w-20 text-right">
                    <Link 
                      href={`/executives/${position.year}`}
                      className="text-lg font-bold text-primary hover:underline"
                    >
                      {position.year}
                    </Link>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{position.position}</h3>
                    {position.divisionLabel && (
                      <p className="text-sm text-muted-foreground">{position.divisionLabel}</p>
                    )}
                    {position.startDate && position.endDate && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(position.startDate).toLocaleDateString()} - {new Date(position.endDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              No positions found.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      {person.skills && person.skills.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {person.skills.map((skill, index) => (
                <Badge key={index} variant="secondary">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Achievements */}
      {person.achievements && person.achievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {person.achievements.map((achievement, index) => (
                <li key={index} className="text-sm text-muted-foreground">
                  {achievement}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
