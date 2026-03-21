// DB-based certificate helpers for gucc-v2

export interface CertParticipant {
    _id: string;
    eventSlug: string;
    teamName: string;
    university: string;
    members: Array<{
        fullName: string;
        email: string;
        gender: string;
    }>;
}

export interface CertConfig {
    _id: string;
    eventSlug: string;
    eventTitle: string;
    templateUrl: string;
    eventDate: string;
    organization: string;
    isActive: boolean;
}

/**
 * Fetch certificate config for an event from the public API.
 * Intended for server components / route handlers that need config detail.
 */
export async function fetchCertificateConfig(
    slug: string,
    baseUrl: string
): Promise<CertConfig | null> {
    try {
        const res = await fetch(`${baseUrl}/api/certificates`, { cache: "no-store" });
        if (!res.ok) return null;
        const list: CertConfig[] = await res.json();
        return list.find((c) => c.eventSlug === slug) ?? null;
    } catch {
        return null;
    }
}

/**
 * Verify a participant by event slug + email (+ optional teamName) via API.
 * Returns matching participant documents or an empty array.
 */
export async function verifyParticipant(
    slug: string,
    email: string,
    teamName?: string,
    baseUrl?: string
): Promise<CertParticipant[]> {
    const url = baseUrl
        ? `${baseUrl}/api/certificates/${slug}/verify`
        : `/api/certificates/${slug}/verify`;

    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, teamName }),
            cache: "no-store",
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data.participants ?? [];
    } catch {
        return [];
    }
}
