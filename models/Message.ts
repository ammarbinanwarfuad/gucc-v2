import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMessage extends Document {
  title: string;
  content: string;
  authorName: string;
  authorRole: "chairperson" | "moderator";
  authorImageUrl?: string;
  priority: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    authorName: { type: String, required: true },
    authorRole: { 
      type: String, 
      enum: ["chairperson", "moderator"], 
      required: true 
    },
    authorImageUrl: { type: String },
    priority: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Message: Model<IMessage> =
  (mongoose.models.Message as Model<IMessage>) ||
  mongoose.model<IMessage>("Message", MessageSchema);
