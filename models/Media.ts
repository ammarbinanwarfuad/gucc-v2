import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMedia extends Document {
  url: string;
  publicId: string;
  name: string;
  type: "image" | "video" | "file";
  size?: number;
  uploadedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    name: { type: String, required: true },
    type: { type: String, enum: ["image", "video", "file"], default: "image" },
    size: { type: Number },
    uploadedBy: { type: String },
  },
  { timestamps: true }
);

export const Media: Model<IMedia> =
  (mongoose.models.Media as Model<IMedia>) ||
  mongoose.model<IMedia>("Media", MediaSchema);
