'use client';

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

interface Team {
  name: string;
  members: string[];
  rank: number | null;
  achievement: string;
}

interface Contest {
  id: number;
  type: "IUPC" | "ICPC" | "NCPC" | "IDPC" | "Hackathon" | "CodeSamurai" | "CP";
  timestamp: string;
  title: string;
  teams: Team[];
  images: string[];
  contestLink: string;
  problemsetLink: string;
  standingsLink: string;
  editorialLink?: string;
  practiceLink?: string;
  authors?: string;
  platform?: string;
}

function ContestTableRow({ contest }: { contest: Contest }) {
  const router = useRouter();
  const bestPerformance = contest.teams.reduce(
    (best, team) => ({
      rank: team.rank !== null && (best.rank === null || team.rank < best.rank) ? team.rank : best.rank,
    }),
    { rank: null as number | null }
  );

  return (
    <TableRow
      className="cursor-pointer hover:bg-muted/50"
      onClick={() => router.push(`/contests/${contest.id}`)}
    >
      <TableCell>{contest.timestamp}</TableCell>
      <TableCell>
        <div>
          <p className="font-medium">{contest.title}</p>
          <Badge variant="outline" className="mt-1">
            {contest.type}
          </Badge>
        </div>
      </TableCell>
      <TableCell>
        <div className="space-y-1">
          {contest.teams.map((team) => (
            <p key={team.name} className="text-sm">
              {team.name}
            </p>
          ))}
        </div>
      </TableCell>
      <TableCell>{bestPerformance.rank || "N/A"}</TableCell>
    </TableRow>
  );
}

export default function ContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    async function fetchContests() {
      try {
        const res = await fetch('/api/contests');
        if (res.ok) {
          const data = await res.json();
          setContests(data);
        }
      } catch (error) {
        console.error('Error fetching contests:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchContests();
  }, []);

  // Sort contests by date in descending order (latest first)
  const sortedContests = contests.sort((a, b) => {
    const dateA = new Date(a.timestamp);
    const dateB = new Date(b.timestamp);
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <div className="container py-8 md:py-12 px-4">
      <h1 className="text-3xl md:text-4xl font-bold mb-6 md:mb-8">GUBIAN Contest History</h1>
      <div className="w-full overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="whitespace-nowrap">Date</TableHead>
              <TableHead className="whitespace-nowrap">Contest</TableHead>
              <TableHead className="whitespace-nowrap">Teams</TableHead>
              <TableHead className="whitespace-nowrap">Best Rank</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  Loading contests...
                </TableCell>
              </TableRow>
            ) : contests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  No contests found
                </TableCell>
              </TableRow>
            ) : (
              sortedContests.map((contest) => (
                <ContestTableRow key={contest.id} contest={contest} />
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
