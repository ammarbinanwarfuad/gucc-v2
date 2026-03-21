import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITextField {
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

export interface ITextLayout {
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

export interface ICertificate extends Document {
    eventSlug: string;
    eventTitle: string;
    templateUrl: string;
    eventDate: string;
    organization: string;
    isActive: boolean;
    certificateText: string;
    textFields: ITextField[];
    textLayout: ITextLayout;
    createdAt: Date;
    updatedAt: Date;
}

const TextFieldSchema = new Schema<ITextField>(
    {
        label: { type: String, required: true },
        template: { type: String, required: true },
        x: { type: Number, default: 50 },
        y: { type: Number, default: 50 },
        width: { type: Number, default: 80 },
        fontSize: { type: Number, default: 3 },
        fontFamily: { type: String, default: "serif" },
        fontWeight: { type: String, default: "normal" },
        fontStyle: { type: String, default: "normal" },
        color: { type: String, default: "#313131" },
        textAlign: { type: String, default: "center" },
        centered: { type: Boolean, default: true },
    },
    { _id: false }
);

const CertificateSchema = new Schema<ICertificate>(
    {
        eventSlug: { type: String, required: true, unique: true, index: true },
        eventTitle: { type: String, required: true },
        templateUrl: { type: String, default: "" },
        eventDate: { type: String, default: "" },
        organization: {
            type: String,
            default: "Green University Computer Club (GUCC)",
        },
        isActive: { type: Boolean, default: false },
        certificateText: { type: String, default: "" },
        textFields: { type: [TextFieldSchema], default: [] },
        textLayout: {
            nameTop: { type: Number, default: 43 },
            nameLeft: { type: Number, default: 50 },
            nameFontSize: { type: Number, default: 4 },
            nameWidth: { type: Number, default: 80 },
            nameAlign: { type: String, default: "center" },
            bodyTop: { type: Number, default: 53 },
            bodyLeft: { type: Number, default: 50 },
            bodyFontSize: { type: Number, default: 2 },
            bodyWidth: { type: Number, default: 85 },
            bodyAlign: { type: String, default: "center" },
            qrBottom: { type: Number, default: 4 },
            qrRight: { type: Number, default: 4 },
            qrSize: { type: Number, default: 9 },
        },
    },
    { timestamps: true }
);

export const Certificate: Model<ICertificate> =
    (mongoose.models.Certificate as Model<ICertificate>) ||
    mongoose.model<ICertificate>("Certificate", CertificateSchema);
