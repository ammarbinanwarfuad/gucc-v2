"use client";

import Link from "next/link";
import Image from "next/image";
import { Award } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Person {
    _id: string;
    fullName: string;
    avatarUrl?: string;
}

interface Position {
    _id: string;
    role: string;
    divisionKey: string;
    year: number;
    displayOrder: number;
    personId: Person;
}

const DIVISION_LABELS: Record<string, string> = {
    main: "Main Panel",
    sport: "Sports Wing",
    gaming: "Gaming Wing",
    media: "Media Wing",
    creative: "Creative Wing",
    academic: "Academic Wing",
};

function MemberCard({ pos, year }: { pos: Position; year: string }) {
    return (
        <Link
            href={`/certificates/executives/${year}/${pos._id}`}
            className="group block bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all p-5 border border-gray-100 dark:border-gray-700 text-center"
        >
            <div className="w-16 h-16 rounded-full overflow-hidden mx-auto mb-3 bg-purple-100 dark:bg-purple-900">
                {pos.personId?.avatarUrl ? (
                    <Image
                        src={pos.personId.avatarUrl}
                        alt={pos.personId.fullName ?? "Executive member"}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <Award className="h-8 w-8 text-purple-500" />
                    </div>
                )}
            </div>
            <p className="font-semibold text-sm text-gray-800 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors line-clamp-2">
                {pos.personId?.fullName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
                {pos.role}
            </p>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2 font-medium">
                View certificate →
            </p>
        </Link>
    );
}

export function WingTabs({ executives, year }: { executives: Position[]; year: string }) {
    // Group by divisionKey, preserving a consistent order
    const DIVISION_ORDER = ["main", "sport", "gaming", "media", "creative", "academic"];

    const grouped = executives.reduce<Record<string, Position[]>>((acc, pos) => {
        const key = pos.divisionKey || "main";
        if (!acc[key]) acc[key] = [];
        acc[key].push(pos);
        return acc;
    }, {});

    // Sort divisions by known order, then append any unknown ones alphabetically
    const divisionKeys = [
        ...DIVISION_ORDER.filter((k) => grouped[k]?.length),
        ...Object.keys(grouped)
            .filter((k) => !DIVISION_ORDER.includes(k))
            .sort(),
    ];

    // If only one wing, skip tabs entirely
    if (divisionKeys.length <= 1) {
        return (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {executives.map((pos) => (
                    <MemberCard key={pos._id} pos={pos} year={year} />
                ))}
            </div>
        );
    }

    return (
        <Tabs defaultValue={divisionKeys[0]}>
            <div className="flex justify-center mb-8">
                <TabsList className="flex-wrap h-auto gap-1">
                    {divisionKeys.map((key) => (
                        <TabsTrigger key={key} value={key}>
                            {DIVISION_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1)}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </div>
            {divisionKeys.map((key) => (
                <TabsContent key={key} value={key}>
                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {grouped[key].map((pos) => (
                            <MemberCard key={pos._id} pos={pos} year={year} />
                        ))}
                    </div>
                </TabsContent>
            ))}
        </Tabs>
    );
}
