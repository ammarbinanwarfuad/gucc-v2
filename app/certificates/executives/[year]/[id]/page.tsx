import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExecutiveCertificateClient } from "./executive-certificate-client";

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
    personId: Person;
}

interface ExecConfig {
    templateUrl: string;
    certificateText: string;
    isActive: boolean;
}

async function getExecCertData(
    year: string,
    id: string
): Promise<{ position: Position; config: ExecConfig } | null> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/certificates/executives/${year}/${id}`, {
            cache: "no-store",
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ year: string; id: string }>;
}) {
    const { year, id } = await params;
    const data = await getExecCertData(year, id);
    return {
        title: data
            ? `${data.position.personId?.fullName} — ${year} Executive Certificate | GUCC`
            : "Executive Certificate | GUCC",
    };
}

export default async function ExecutiveCertificatePage({
    params,
}: {
    params: Promise<{ year: string; id: string }>;
}) {
    const { year, id } = await params;
    const data = await getExecCertData(year, id);

    if (!data) {
        notFound();
    }

    const { position, config } = data;

    // Resolve division display name
    const divisionLabels: Record<string, string> = {
        main: "Main Panel",
        sport: "Sports Wing",
        gaming: "Gaming Wing",
        media: "Media Wing",
        creative: "Creative Wing",
        academic: "Academic Wing",
    };
    const wing = divisionLabels[position.divisionKey] ?? position.divisionKey;

    // Replace placeholders in certificate text
    const certificateText = config.certificateText
        .replace(/\[NAME\]/g, position.personId?.fullName ?? "")
        .replace(/\[POSITION\]/g, position.role)
        .replace(/\[WING\]/g, wing)
        .replace(/\[YEAR\]/g, String(year));

    return (
        <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-gray-900 dark:to-gray-950 py-6 sm:py-12 px-4">
            <div className="container mx-auto max-w-5xl">
                <div className="mb-6">
                    <Link
                        href={`/certificates/executives/${year}`}
                        className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 font-medium text-sm sm:text-base transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to {year} Executives
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 lg:p-8 overflow-x-auto">
                    <ExecutiveCertificateClient
                        personName={position.personId?.fullName ?? ""}
                        role={position.role}
                        wing={wing}
                        year={String(year)}
                        templateUrl={config.templateUrl}
                        certificateText={certificateText}
                    />
                </div>
            </div>
        </div>
    );
}
