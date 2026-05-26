/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState, memo } from "react";
import { CertificateQR } from "@/components/certificate-qr";

export interface TextLayout {
    nameTop: number;
    nameLeft: number;
    nameFontSize: number;
    nameWidth: number;
    nameAlign: string;
    bodyTop: number;
    bodyLeft: number;
    bodyFontSize: number;
    bodyWidth: number;
    bodyAlign: string;
    qrBottom: number;
    qrRight: number;
    qrSize: number;
}

const DEFAULT_LAYOUT: TextLayout = {
    nameTop: 43, nameLeft: 50, nameFontSize: 4, nameWidth: 80, nameAlign: "center",
    bodyTop: 53, bodyLeft: 50, bodyFontSize: 2, bodyWidth: 85, bodyAlign: "center",
    qrBottom: 4, qrRight: 4, qrSize: 9,
};

function blockTransform(align: string): string | undefined {
    if (align === "center") return "translateX(-50%)";
    if (align === "right") return "translateX(-100%)";
    return undefined;
}

export interface TextField {
    label: string;
    template: string;
    x: number;
    y: number;
    width: number;
    fontSize: number;
    fontFamily: string;
    fontWeight: string;
    fontStyle: string;
    color: string;
    textAlign: string;
    centered: boolean;
}

interface CertificateTemplateProps {
    name: string;
    teamName: string;
    university: string;
    gender: string;
    templateUrl: string;
    eventTitle?: string;
    eventDate?: string;
    organization?: string;
    certificateText?: string;
    textFields?: TextField[];
    layout?: TextLayout;
    verifyUrl?: string;
}

function resolveTemplate(template: string, vars: Record<string, string>): string {
    let result = template.replace(/\[if:(\w+)\]([\s\S]*?)\[\/if\]/g, (_, varName, content) => {
        return vars[varName]?.trim() ? content : "";
    });
    result = result.replace(/\{\{(\w+)\}\}/g, (_, varName) => vars[varName] ?? "");
    return result.trim();
}

function applyCertText(template: string, vars: Record<string, string>): React.ReactNode {
    const boldKeys = ["[NAME]", "[TEAM]", "[UNIVERSITY]", "[GENDER]"];
    const allKeys = [...boldKeys, "[EVENT]", "[DATE]", "[ORG]"];
    const keyToVar: Record<string, string> = {
        "[NAME]": vars.name ?? "",
        "[TEAM]": vars.teamName ?? "",
        "[UNIVERSITY]": vars.university ?? "",
        "[GENDER]": vars.gender ?? "their",
        "[EVENT]": vars.eventTitle ?? "",
        "[DATE]": vars.eventDate ?? "",
        "[ORG]": vars.organization ?? "",
    };
    const pattern = new RegExp(allKeys.map((k) => k.replace(/[[\]]/g, "\\$&")).join("|"), "gi");
    const parts: React.ReactNode[] = [];
    let last = 0;
    let match: RegExpExecArray | null;
    let i = 0;
    while ((match = pattern.exec(template)) !== null) {
        if (match.index > last) parts.push(template.slice(last, match.index));
        const key = match[0].toUpperCase();
        const value = keyToVar[key] ?? match[0];
        parts.push(boldKeys.includes(key) ? <strong key={i++}>{value}</strong> : value);
        last = match.index + match[0].length;
    }
    if (last < template.length) parts.push(template.slice(last));
    return <>{parts}</>;
}

function CertificateTemplateInner(props: CertificateTemplateProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [svgContent, setSvgContent] = useState<string | null>(null);
    const [svgLoaded, setSvgLoaded] = useState(false);

    useEffect(() => {
        if (!props.templateUrl) return;

        fetch(props.templateUrl)
            .then((r) => r.text())
            .then((text) => {
                if (text.trim().startsWith("<svg") || text.trim().startsWith("<?xml")) {
                    setSvgContent(text);
                }
                setSvgLoaded(true);
            })
            .catch(() => setSvgLoaded(true));
    }, [props.templateUrl]);

    const genderText =
        props.gender === "his" ? "his" : props.gender === "her" ? "her" : "their";

    const vars: Record<string, string> = {
        name: props.name,
        teamName: props.teamName,
        university: props.university,
        gender: genderText,
        eventTitle: props.eventTitle ?? "",
        eventDate: props.eventDate ?? "",
        organization: props.organization ?? "Green University Computer Club (GUCC)",
    };

    const lay = { ...DEFAULT_LAYOUT, ...props.layout };

    return (
        <div
            id="certificate-container"
            ref={containerRef}
            className="relative w-full max-w-5xl mx-auto bg-white"
            style={{ aspectRatio: "1123 / 794", minHeight: "400px", containerType: "inline-size" }}
        >
            {svgContent ? (
                <div
                    className="w-full h-full absolute inset-0"
                    style={{ lineHeight: 0 }}
                    dangerouslySetInnerHTML={{
                        __html: svgContent.replace(
                            /<svg/,
                            '<svg preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;position:absolute;inset:0"'
                        ),
                    }}
                />
            ) : (
                <img
                    src={props.templateUrl}
                    alt="Certificate Template"
                    className="w-full h-full absolute inset-0 object-contain"
                    onLoad={() => setSvgLoaded(true)}
                    loading="eager"
                    decoding="async"
                    crossOrigin="anonymous"
                />
            )}

            {svgLoaded && props.certificateText && (
                <>
                    <div
                        className="absolute"
                        style={{
                            left: `${lay.nameLeft}%`,
                            top: `${lay.nameTop}%`,
                            transform: blockTransform(lay.nameAlign),
                            width: `${lay.nameWidth}%`,
                            textAlign: lay.nameAlign as React.CSSProperties["textAlign"],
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
                                fontSize: `${lay.nameFontSize}cqw`,
                            }}
                        >
                            {props.name}
                        </span>
                    </div>
                    <div
                        className="absolute"
                        style={{
                            left: `${lay.bodyLeft}%`,
                            top: `${lay.bodyTop}%`,
                            transform: blockTransform(lay.bodyAlign),
                            width: `${lay.bodyWidth}%`,
                            textAlign: lay.bodyAlign as React.CSSProperties["textAlign"],
                            pointerEvents: "none",
                        }}
                    >
                        <span
                            className="text-[#313131] break-words"
                            style={{
                                fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                                lineHeight: "1.5",
                                fontSize: `${lay.bodyFontSize}cqw`,
                            }}
                        >
                            {applyCertText(props.certificateText, vars)}
                        </span>
                    </div>
                </>
            )}

            {svgLoaded && !props.certificateText && props.textFields && props.textFields.map((field, idx) => {
                const text = resolveTemplate(field.template, vars);
                if (!text) return null;
                return (
                    <div
                        key={idx}
                        className="absolute"
                        style={{
                            left: `${field.x}%`,
                            top: `${field.y}%`,
                            width: `${field.width}%`,
                            transform: field.centered ? "translateX(-50%)" : undefined,
                            textAlign: field.textAlign as React.CSSProperties["textAlign"],
                            pointerEvents: "none",
                            fontSize: `${field.fontSize}cqw`,
                            fontFamily:
                                field.fontFamily === "serif"
                                    ? 'Georgia, Cambria, "Times New Roman", Times, serif'
                                    : field.fontFamily,
                            fontWeight: field.fontWeight,
                            fontStyle: field.fontStyle,
                            color: field.color,
                            lineHeight: "1.4",
                            wordBreak: "break-word",
                        }}
                    >
                        {text}
                    </div>
                );
            })}

            {svgLoaded && props.verifyUrl && (
                <div
                    className="absolute"
                    style={{ bottom: `${lay.qrBottom}%`, right: `${lay.qrRight}%`, width: `${lay.qrSize}%`, aspectRatio: "1 / 1" }}
                >
                    <CertificateQR url={props.verifyUrl} />
                </div>
            )}
        </div>
    );
}

export const CertificateTemplate = memo(function CertificateTemplate(
    props: CertificateTemplateProps
) {
    return <CertificateTemplateInner key={props.templateUrl || "certificate-template"} {...props} />;
});
