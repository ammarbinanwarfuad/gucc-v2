import { notFound } from "next/navigation";
import { CertificateVerifyClient } from "./certificate-verify-client";

async function getParticipantById(
    slug: string,
    id: string,
    email: string
): Promise<{ participant: unknown; config: unknown } | null> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
        // Verify via the public API
        const res = await fetch(`${baseUrl}/api/certificates/${slug}/verify`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
            cache: "no-store",
        });
        if (!res.ok) return null;
        const data = await res.json();
        const participants: Array<{ _id: string }> = Array.isArray(data) ? data : [];
        const participant = participants.find((p) => p._id === id) ?? participants[0];
        if (!participant) return null;

        // Fetch config
        const cfgRes = await fetch(`${baseUrl}/api/certificates`, { cache: "no-store" });
        if (!cfgRes.ok) return null;
        const allCerts = await cfgRes.json();
        const config = allCerts.find((c: { eventSlug: string }) => c.eventSlug === slug);
        if (!config) return null;

        return { participant, config };
    } catch {
        return null;
    }
}

export default async function CertificateVerifyPage({
    params,
    searchParams,
}: {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ id?: string; email?: string }>;
}) {
    const { slug } = await params;
    const { id, email } = await searchParams;

    if (!email) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Certificate Not Found</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                        Missing verification credentials.
                    </p>
                    <a
                        href={`/certificates/${slug}`}
                        className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
                    >
                        Go Back to Verification
                    </a>
                </div>
            </div>
        );
    }

    const result = await getParticipantById(slug, id ?? "", email);

    if (!result) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-4">Certificate Not Found</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">
                        Participant not found. Please verify your credentials.
                    </p>
                    <a
                        href={`/certificates/${slug}`}
                        className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors"
                    >
                        Go Back to Verification
                    </a>
                </div>
            </div>
        );
    }

    return (
        <CertificateVerifyClient
            participant={result.participant as Parameters<typeof CertificateVerifyClient>[0]["participant"]}
            config={result.config as Parameters<typeof CertificateVerifyClient>[0]["config"]}
            verifiedEmail={email}
            slug={slug}
        />
    );
}
