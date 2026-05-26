/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { downloadAsPNG, downloadAsPDF } from "@/lib/certificates/download";

interface ExecutiveCertificateClientProps {
    personName: string;
    role: string;
    wing: string;
    year: string;
    templateUrl: string;
    certificateText: string;
}

export function ExecutiveCertificateClient({
    personName,
    year,
    templateUrl,
    certificateText,
}: ExecutiveCertificateClientProps) {
    const [svgLoaded, setSvgLoaded] = useState(false);
    const [downloadingPNG, setDownloadingPNG] = useState(false);
    const [downloadingPDF, setDownloadingPDF] = useState(false);

    const sanitize = (s: string) =>
        s.replace(/[^a-z0-9]/gi, "_").toLowerCase().substring(0, 50);

    const handlePNG = async () => {
        setDownloadingPNG(true);
        try {
            await downloadAsPNG(
                "executive-certificate-container",
                `GUCC_${year}_Executive_Certificate_${sanitize(personName)}.png`
            );
        } catch {
            alert("Failed to download PNG. Please try again.");
        } finally {
            setDownloadingPNG(false);
        }
    };

    const handlePDF = async () => {
        setDownloadingPDF(true);
        try {
            await downloadAsPDF(
                "executive-certificate-container",
                `GUCC_${year}_Executive_Certificate_${sanitize(personName)}.pdf`
            );
        } catch {
            alert("Failed to download PDF. Please try again.");
        } finally {
            setDownloadingPDF(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Certificate preview */}
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-2 sm:p-4 overflow-x-auto">
                <div
                    id="executive-certificate-container"
                    className="relative w-full max-w-5xl mx-auto bg-white"
                    style={{ aspectRatio: "1123 / 794", minHeight: "400px" }}
                >
                    {/* Background template */}
                    <img
                        src={templateUrl}
                        alt="Executive Certificate Template"
                        className="w-full h-auto absolute inset-0 object-contain"
                        onLoad={() => setSvgLoaded(true)}
                        loading="eager"
                        decoding="async"
                        crossOrigin="anonymous"
                    />

                    {/* Text overlays */}
                    {svgLoaded && (
                        <>
                            {/* Name */}
                            <div
                                className="absolute"
                                style={{
                                    left: "50%",
                                    top: "40%",
                                    transform: "translateX(-50%)",
                                    width: "80%",
                                    textAlign: "center",
                                    pointerEvents: "none",
                                }}
                            >
                                <span
                                    className="font-bold text-[#313131] break-words"
                                    style={{
                                        fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                                        fontStyle: "italic",
                                        letterSpacing: "0.05em",
                                        lineHeight: "1.2",
                                        fontSize: "clamp(1.25rem, 4vw, 3rem)",
                                    }}
                                >
                                    {personName}
                                </span>
                            </div>

                            {/* Certificate body text */}
                            <div
                                className="absolute"
                                style={{
                                    left: "50%",
                                    top: "52%",
                                    transform: "translateX(-50%)",
                                    width: "80%",
                                    textAlign: "center",
                                    pointerEvents: "none",
                                }}
                            >
                                <span
                                    className="text-[#313131] leading-relaxed break-words"
                                    style={{
                                        fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                                        lineHeight: "1.5",
                                        fontSize: "clamp(0.65rem, 1.8vw, 1rem)",
                                    }}
                                >
                                    {certificateText}
                                </span>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Download buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                    onClick={handlePNG}
                    disabled={downloadingPNG || downloadingPDF}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {downloadingPNG ? (
                        <><span className="animate-spin">⏳</span><span>Generating PNG...</span></>
                    ) : (
                        <><span>📥</span><span>Download as PNG</span></>
                    )}
                </button>

                <button
                    onClick={handlePDF}
                    disabled={downloadingPNG || downloadingPDF}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {downloadingPDF ? (
                        <><span className="animate-spin">⏳</span><span>Generating PDF...</span></>
                    ) : (
                        <><span>📄</span><span>Download as PDF</span></>
                    )}
                </button>
            </div>
        </div>
    );
}
