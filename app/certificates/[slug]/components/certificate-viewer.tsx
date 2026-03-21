"use client";

import { useState, useMemo, useEffect } from "react";
import { CertificateTemplate, TextField, TextLayout } from "./certificate-template";
import { DownloadButtons } from "./download-buttons";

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

interface CertificateViewerProps {
    participant: Participant;
    verifiedEmail: string;
    templateUrl: string;
    eventTitle: string;
    eventDate?: string;
    organization?: string;
    eventSlug: string;
    certificateText?: string;
    textFields?: TextField[];
    textLayout?: TextLayout;
}

export function CertificateViewer({
    participant,
    verifiedEmail,
    templateUrl,
    eventTitle,
    eventDate,
    organization,
    eventSlug,
    certificateText,
    textFields,
    textLayout,
}: CertificateViewerProps) {
    const defaultMemberIndex = useMemo(() => {
        if (!verifiedEmail) return 0;
        const emailLower = verifiedEmail.toLowerCase().trim();
        const index = participant.members.findIndex(
            (m) => m.email.toLowerCase().trim() === emailLower
        );
        return index >= 0 ? index : 0;
    }, [participant.members, verifiedEmail]);

    const [selectedMember, setSelectedMember] = useState<Member>(
        participant.members[defaultMemberIndex]
    );

    useEffect(() => {
        setSelectedMember(participant.members[defaultMemberIndex]);
    }, [participant.members, defaultMemberIndex]);

    const [verifyUrl, setVerifyUrl] = useState('');
    useEffect(() => {
        setVerifyUrl(
            `${window.location.origin}/certificates/${eventSlug}/verify?id=${participant._id}&email=${encodeURIComponent(selectedMember.email)}`
        );
    }, [eventSlug, participant._id, selectedMember.email]);

    return (
        <div className="space-y-4 sm:space-y-6">
            {participant.members.length > 1 && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 sm:p-6">
                    <label
                        htmlFor="member-select"
                        className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                    >
                        Select Team Member
                    </label>
                    <select
                        id="member-select"
                        value={participant.members.indexOf(selectedMember)}
                        onChange={(e) =>
                            setSelectedMember(participant.members[parseInt(e.target.value)])
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-green-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm sm:text-base"
                    >
                        {participant.members.map((member, idx) => (
                            <option key={idx} value={idx}>
                                {member.fullName} ({member.email})
                            </option>
                        ))}
                    </select>
                </div>
            )}

            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-2 sm:p-4 overflow-x-auto">
                <div className="min-w-full" style={{ minWidth: "300px" }}>
                    <CertificateTemplate
                        name={selectedMember.fullName}
                        teamName={participant.teamName}
                        university={participant.university}
                        gender={selectedMember.gender}
                        templateUrl={templateUrl}
                        eventTitle={eventTitle}
                        eventDate={eventDate}
                        organization={organization}
                        certificateText={certificateText}
                        textFields={textFields}
                        layout={textLayout}
                        verifyUrl={verifyUrl}
                    />
                </div>
            </div>

            <DownloadButtons
                participantName={selectedMember.fullName}
                teamName={participant.teamName}
                eventSlug={eventSlug}
            />
        </div>
    );
}
