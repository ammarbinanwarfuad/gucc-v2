import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { VerificationForm } from "./components/verification-form";

async function getCertificateConfig(slug: string) {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/certificates`, { cache: "no-store" });
        if (!res.ok) return null;
        const list = await res.json();
        return list.find((c: { eventSlug: string }) => c.eventSlug === slug) ?? null;
    } catch {
        return null;
    }
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const config = await getCertificateConfig(slug);
    return {
        title: config
            ? `${config.eventTitle} Certificate | GUCC`
            : "Certificate | GUCC",
        description: config
            ? `Verify and download your ${config.eventTitle} participation certificate`
            : "Verify your GUCC participation certificate",
    };
}

export default async function EventCertificatePage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const config = await getCertificateConfig(slug);

    if (!config) {
        notFound();
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-950 py-6 sm:py-12 px-4">
            <div className="container mx-auto max-w-4xl">
                <div className="mb-6">
                    <Link
                        href="/certificates"
                        className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300 font-medium text-sm sm:text-base transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Certificates
                    </Link>
                </div>

                <div className="text-center mb-8 sm:mb-12">
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-4">
                        {config.eventTitle} — Participation Certificate
                    </h1>
                    <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300">
                        Verify your participation and download your personalized certificate
                    </p>
                </div>

                <VerificationForm eventSlug={slug} />
            </div>
        </div>
    );
}
