import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IBlogPost extends Document {
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImageUrl?: string;
  tags: string[];
  status: "draft" | "published";
  publishedAt?: Date;
  authorId?: Types.ObjectId;
  source: "custom" | "hashnode";
  hashnodeId?: string;
  hashnodeUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    coverImageUrl: { type: String },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date },
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    source: { type: String, enum: ["custom", "hashnode"], default: "custom" },
    hashnodeId: { type: String, index: true },
    hashnodeUrl: { type: String },
  },
  { timestamps: true }
);

export const BlogPost: Model<IBlogPost> =
  (mongoose.models.BlogPost as Model<IBlogPost>) ||
  mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);
