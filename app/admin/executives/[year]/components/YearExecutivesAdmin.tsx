"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, Building2, Layers } from "lucide-react";
import Link from "next/link";

interface YearExecutivesAdminProps {
  year: string;
  executive: {
    _id: string;
    year: string;
    organizationType: string;
    [key: string]: unknown;
  };
  positions: Array<{
    _id: string;
    position: string;
    personId: unknown;
    [key: string]: unknown;
  }>;
  orgConfig: {
    divisions?: Array<{ key: string; label: string }>;
    [key: string]: unknown;
  } | null;
}

export function YearExecutivesAdmin({
  year,
  executive,
  positions,
  orgConfig
}: YearExecutivesAdminProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const facultyCount = positions.filter(
    (pos) => (pos.personId as { type?: string }).type === "faculty"
  ).length;

  const students = positions.filter(p => (p.personId as { type?: string }).type === 'student');

  const divisions = orgConfig?.divisions || [];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link href="/admin/executives">
        <Button variant="outline" size="sm">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Executives
        </Button>
      </Link>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Organization Type
            </CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {executive.organizationType}
            </div>
            <p className="text-xs text-muted-foreground">
              {executive.organizationType === "simple" && "No divisions"}
              {executive.organizationType === "campuses" && `${divisions.length} campuses`}
              {executive.organizationType === "wings" && `${divisions.length} wings`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Faculty Members
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facultyCount}</div>
            <p className="text-xs text-muted-foreground">
              Faculty advisors and moderators
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Student Executives
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
            <p className="text-xs text-muted-foreground">
              Student executive members
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="positions">All Positions</TabsTrigger>
          {divisions.length > 0 && (
            <TabsTrigger value="divisions">Divisions</TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Year Information</CardTitle>
              <CardDescription>
                Executive panel configuration for {year}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <span className="text-sm font-medium">Academic Year:</span>
                <span className="ml-2 text-sm text-muted-foreground">{year}</span>
              </div>
              <div>
                <span className="text-sm font-medium">Organization Type:</span>
                <Badge variant="outline" className="ml-2 capitalize">
                  {executive.organizationType}
                </Badge>
              </div>
              <div>
                <span className="text-sm font-medium">Total Positions:</span>
                <span className="ml-2 text-sm text-muted-foreground">
                  {positions.length}
                </span>
              </div>
              {divisions.length > 0 && (
                <div>
                  <span className="text-sm font-medium">Divisions:</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {divisions.map((div: { key: string; label: string }) => (
                      <Badge key={String(div.key)} variant="secondary">
                        {div.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="positions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Positions ({positions.length})</CardTitle>
              <CardDescription>
                Complete list of positions for {year}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {positions.map((pos, idx) => {
                  const person = pos.personId as { name?: string; type?: string; designation?: string };

                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="font-medium">{person.name || "Unknown"}</div>
                        <p className="text-sm text-muted-foreground">{person.designation || 'N/A'}</p>
                      </div>
                      <Badge variant={person.type === "faculty" ? "default" : "secondary"}>
                        {person.type || "unknown"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {divisions.length > 0 && (
          <TabsContent value="divisions" className="space-y-4">
            {positions.map((position) => {
              const divPositions = positions.filter(
                (pos) => pos.divisionKey === position.divisionKey
              );

              return (
                <Card key={String(position.divisionKey || 'default')}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {String(position.divisionLabel || 'Division')}
                    </CardTitle>
                    <CardDescription>
                      {divPositions.length} positions in this division
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {divPositions.map((pos, idx: number) => {
                        const person = pos.personId as { name?: string; type?: string } | undefined;
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex-1">
                              <div className="font-medium">
                                {person?.name || "Unknown"}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {String(pos.position)}
                              </div>
                            </div>
                            <Badge
                              variant={
                                person?.type === "faculty"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {person?.type || "unknown"}
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
