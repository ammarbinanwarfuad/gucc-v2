"use client";

import { useRouter } from "next/navigation";
import { CertificateViewer } from "../components/certificate-viewer";

interface Member {
    fullName: string;
    email: string;
    gender: string;
}

interface Participant {
    _id: string;
    teamName: string;
    university: string;
    members: Member[];
}

interface Config {
    eventSlug: string;
    eventTitle: string;
    templateUrl: string;
    eventDate?: string;
    organization?: string;
    certificateText?: string;
    textFields?: Array<{
        label: string; template: string; x: number; y: number; width: number;
        fontSize: number; fontFamily: string; fontWeight: string; fontStyle: string;
        color: string; textAlign: string; centered: boolean;
    }>;
    textLayout?: {
        nameTop?: number; nameLeft?: number; nameFontSize?: number;
        nameWidth?: number; nameAlign?: string;
        bodyTop?: number; bodyLeft?: number; bodyFontSize?: number;
        bodyWidth?: number; bodyAlign?: string;
    };
}

interface CertificateVerifyClientProps {
    participant: Participant;
    config: Config;
    verifiedEmail: string;
    slug: string;
}

export function CertificateVerifyClient({
    participant,
    config,
    verifiedEmail,
    slug,
}: CertificateVerifyClientProps) {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-950 py-4 sm:py-8 px-4">
            <div className="container mx-auto max-w-6xl">
                <div className="mb-4 sm:mb-6">
                    <button
                        onClick={() => router.push(`/certificates/${slug}`)}
                        className="text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium flex items-center gap-2 text-sm sm:text-base"
                    >
                        ← Back to Verification
                    </button>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 lg:p-8 overflow-x-auto">
                    <CertificateViewer
                        participant={participant}
                        verifiedEmail={verifiedEmail}
                        templateUrl={config.templateUrl}
                        eventTitle={config.eventTitle}
                        eventDate={config.eventDate}
                        organization={config.organization}
                        eventSlug={slug}
                        certificateText={config.certificateText}
                        textFields={config.textFields}
                        textLayout={config.textLayout}
                    />
                </div>
            </div>
        </div>
    );
}
