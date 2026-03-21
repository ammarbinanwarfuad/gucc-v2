import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICertificateMember {
    fullName: string;
    email: string;
    gender?: string;
}

export interface ICertificateParticipant extends Document {
    eventSlug: string;
    teamName?: string;
    university?: string;
    members: ICertificateMember[];
    createdAt: Date;
    updatedAt: Date;
}

const CertificateParticipantSchema = new Schema<ICertificateParticipant>(
    {
        eventSlug: { type: String, required: true, index: true },
        teamName: { type: String, default: "" },
        university: { type: String, default: "" },
        members: [
            {
                fullName: { type: String, required: true },
                email: { type: String, required: true },
                gender: { type: String, default: "" },
            },
        ],
    },
    { timestamps: true }
);

// Compound index for fast email lookups per event
CertificateParticipantSchema.index({ eventSlug: 1, "members.email": 1 });

export const CertificateParticipant: Model<ICertificateParticipant> =
    (mongoose.models.CertificateParticipant as Model<ICertificateParticipant>) ||
    mongoose.model<ICertificateParticipant>(
        "CertificateParticipant",
        CertificateParticipantSchema
    );
