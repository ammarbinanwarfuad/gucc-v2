import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICollaboration extends Document {
  name: string;
  imageUrl: string;
  description: string;
  order?: number;
  isFeatured?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CollaborationSchema = new Schema<ICollaboration>(
  {
    name: { type: String, required: true },
    imageUrl: { type: String, required: true },
    description: { type: String, required: true },
    order: { type: Number },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Collaboration: Model<ICollaboration> =
  (mongoose.models.Collaboration as Model<ICollaboration>) ||
  mongoose.model<ICollaboration>("Collaboration", CollaborationSchema);
