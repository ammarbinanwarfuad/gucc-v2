"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award } from "lucide-react";

interface PositionResult {
    positionId: string;
    year: string;
    position: string;
    divisionKey: string;
    divisionLabel: string;
    personName: string;
}

export function ExecVerificationForm({ years }: { years: string[] }) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [role, setRole] = useState("");
    const [year, setYear] = useState(years[0] ?? "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [results, setResults] = useState<PositionResult[]>([]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setResults([]);

        if (!email.trim() || !year) {
            setError("Email and year are required.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/certificates/executives/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim(), email: email.trim(), role: role.trim(), year }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data?.error || "Verification failed. Please check your details.");
                return;
            }

            const matches: PositionResult[] = Array.isArray(data) ? data : [];

            if (matches.length === 0) {
                setError("No matching position found. Please verify your details.");
            } else if (matches.length === 1) {
                router.push(`/certificates/executives/${matches[0].year}/${matches[0].positionId}`);
            } else {
                setResults(matches);
            }
        } catch {
            setError("An error occurred. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-lg mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 sm:p-8">
                <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center mx-auto mb-3">
                        <Award className="h-7 w-7 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">
                        Verify Your Executive Certificate
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                        Enter your details to access your certificate
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Full Name <span className="text-gray-400 text-xs">(as registered)</span>
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Md. Abrar Jahin"
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your registered email"
                            required
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Position / Role <span className="text-gray-400 text-xs">(optional — e.g. President, Web Developer)</span>
                        </label>
                        <input
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. President, Vice-President, Web Developer"
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-400 text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Year <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            required
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                        >
                            {years.length === 0 && <option value="">No years available</option>}
                            {years.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || years.length === 0}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                    >
                        {loading ? "Verifying..." : "Verify & Get Certificate"}
                    </button>
                </form>

                {/* Multiple positions found — picker */}
                {results.length > 1 && (
                    <div className="mt-6">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                            Multiple positions found for <span className="font-bold">{results[0].personName}</span> in {year}. Select one:
                        </p>
                        <div className="space-y-2">
                            {results.map((r) => (
                                <button
                                    key={r.positionId}
                                    onClick={() => router.push(`/certificates/executives/${r.year}/${r.positionId}`)}
                                    className="w-full text-left px-4 py-3 rounded-lg border border-purple-200 dark:border-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/30 transition-colors"
                                >
                                    <p className="font-semibold text-sm text-gray-800 dark:text-white">{r.position}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{r.divisionLabel}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
