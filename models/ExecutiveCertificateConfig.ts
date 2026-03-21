import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExecutiveCertificateConfig extends Document {
    templateUrl: string;
    certificateText: string;
    isActive: boolean;
    updatedAt: Date;
}

const ExecutiveCertificateConfigSchema =
    new Schema<IExecutiveCertificateConfig>(
        {
            templateUrl: { type: String, default: "" },
            // Supports placeholders: [NAME], [POSITION], [WING], [YEAR]
            certificateText: {
                type: String,
                default:
                    "This is to certify that [NAME] has served as [POSITION] of [WING] during the year [YEAR]. Their dedication and contribution to the organization is hereby acknowledged and appreciated.",
            },
            isActive: { type: Boolean, default: false },
        },
        { timestamps: true }
    );

export const ExecutiveCertificateConfig: Model<IExecutiveCertificateConfig> =
    (mongoose.models
        .ExecutiveCertificateConfig as Model<IExecutiveCertificateConfig>) ||
    mongoose.model<IExecutiveCertificateConfig>(
        "ExecutiveCertificateConfig",
        ExecutiveCertificateConfigSchema
    );
