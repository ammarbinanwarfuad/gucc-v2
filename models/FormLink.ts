import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFormLink extends Document {
  title: string;
  slug: string;
  url: string;
  createdAt: Date;
  updatedAt: Date;
}

const FormLinkSchema = new Schema<IFormLink>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    url: { type: String, required: true },
  },
  { timestamps: true }
);

export const FormLink: Model<IFormLink> =
  (mongoose.models.FormLink as Model<IFormLink>) ||
  mongoose.model<IFormLink>("FormLink", FormLinkSchema);
