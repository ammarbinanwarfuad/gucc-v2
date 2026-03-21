"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface VerificationFormProps {
    eventSlug: string;
}

export function VerificationForm({ eventSlug }: VerificationFormProps) {
    const router = useRouter();
    const [teamName, setTeamName] = useState("");
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<Array<{ _id: string; teamName: string; university: string; members: Array<{ email: string }> }>>([]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setResults([]);

        if (!email.trim()) {
            setError("Email is required for verification");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`/api/certificates/${eventSlug}/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), teamName: teamName.trim() || undefined }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data?.error || "An error occurred. Please try again.");
                return;
            }

            const found: Array<{ _id: string; teamName: string; university: string; members: Array<{ email: string }> }> = Array.isArray(data) ? data : [];

            if (found.length === 0) {
                setError(
                    "Verification failed. Please ensure your email (and team name if applicable) are correct."
                );
            } else if (found.length === 1) {
                router.push(
                    `/certificates/${eventSlug}/verify?id=${found[0]._id}&email=${encodeURIComponent(email.trim())}`
                );
            } else {
                setResults(found);
            }
        } catch {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 lg:p-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-gray-800 dark:text-white">
                    Verify Your Participation
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4 sm:mb-6">
                    Enter your email address to verify your participation and download your certificate.
                    Optionally include your team name if you participated in a team.
                </p>

                <form onSubmit={handleSearch} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            required
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400"
                        />
                    </div>

                    <div>
                        <label htmlFor="teamName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Team Name <span className="text-gray-400 text-xs">(optional — for team events)</span>
                        </label>
                        <input
                            id="teamName"
                            type="text"
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            placeholder="Enter your team name"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-md text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Searching..." : "Verify & Generate Certificate"}
                    </button>
                </form>

                {results.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-white">
                            Multiple teams found — select yours:
                        </h3>
                        <div className="space-y-2">
                            {results.map((r) => (
                                <button
                                    key={r._id}
                                    onClick={() =>
                                        router.push(
                                            `/certificates/${eventSlug}/verify?id=${r._id}&email=${encodeURIComponent(email.trim())}`
                                        )
                                    }
                                    className="w-full text-left bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-200 dark:border-gray-600 rounded-md p-4 transition-colors"
                                >
                                    <div className="font-semibold text-gray-800 dark:text-white">{r.teamName}</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-300">{r.university}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {r.members.length} member(s)
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
