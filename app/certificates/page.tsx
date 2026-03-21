import Link from "next/link";
import { Award } from "lucide-react";

async function getActiveCertificates() {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
        const res = await fetch(`${baseUrl}/api/certificates`, { cache: "no-store" });
        if (!res.ok) return [];
        return res.json();
    } catch {
        return [];
    }
}

export const metadata = {
    title: "Certificates | GUCC",
    description: "Verify and download your GUCC event participation certificates",
};

export default async function CertificatesIndexPage() {
    const certs = await getActiveCertificates();

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-950 py-12 px-4">
            <div className="container mx-auto max-w-4xl">
                <div className="text-center mb-12">
                    <Award className="h-12 w-12 mx-auto text-green-600 mb-4" />
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-4">
                        GUCC Certificates
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300">
                        Verify your participation and download your personalized certificate
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                    {certs.map((cert: { eventSlug: string; eventTitle: string; eventDate: string }) => (
                        <Link
                            key={cert.eventSlug}
                            href={`/certificates/${cert.eventSlug}`}
                            className="group block bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100 dark:border-gray-700"
                        >
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center group-hover:bg-green-200 dark:group-hover:bg-green-800 transition-colors">
                                    <Award className="h-6 w-6 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
                                        {cert.eventTitle}
                                    </h2>
                                    {cert.eventDate && (
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            {new Date(cert.eventDate).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                            })}
                                        </p>
                                    )}
                                    <p className="text-sm text-green-600 dark:text-green-400 mt-2 font-medium">
                                        Verify &amp; Download →
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ))}

                    {/* Executive certificates card */}
                    <Link
                        href="/certificates/executives"
                        className="group block bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-100 dark:border-gray-700"
                    >
                        <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center group-hover:bg-purple-200 dark:group-hover:bg-purple-800 transition-colors">
                                <Award className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors">
                                    Executive Member Certificates
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    For GUCC executive panel members
                                </p>
                                <p className="text-sm text-purple-600 dark:text-purple-400 mt-2 font-medium">
                                    View certificates →
                                </p>
                            </div>
                        </div>
                    </Link>
                </div>

                {certs.length === 0 && (
                    <div className="text-center mt-8">
                        <p className="text-gray-500 dark:text-gray-400">No event certificates available yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
