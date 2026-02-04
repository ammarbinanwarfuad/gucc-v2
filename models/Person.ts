import mongoose, { Schema, Document, Model } from "mongoose";

// Person represents a unique individual (student or faculty)
export interface IPerson extends Document {
  // Unique identifier
  studentId?: string;        // For students (9-digit ID)
  email?: string;            // For faculty or unique identification
  
  // Personal information (single source of truth)
  name: string;
  type: "student" | "faculty";
  
  // Contact information
  contact?: string;
  designation?: string;      // For faculty (e.g., "Senior Lecturer")
  
  // Cloudinary integration
  avatarUrl?: string;
  avatarPublicId?: string;
  avatarPosition?: { x: number; y: number };
  avatarScale?: number;
  
  // Social links (updated once, applies everywhere)
  linkedin?: string;
  github?: string;
  twitter?: string;
  facebook?: string;
  mail?: string;
  
  // Bio and additional info
  bio?: string;
  achievements?: string[];
  skills?: string[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;         // For alumni/current status
}

const PersonSchema = new Schema<IPerson>(
  {
    studentId: { 
      type: String, 
      sparse: true,          // Allows null but enforces uniqueness when present
      unique: true,
      index: true 
    },
    email: { 
      type: String, 
      sparse: true,
      unique: true,
      index: true 
    },
    name: { type: String, required: true, index: true },
    type: { 
      type: String, 
      enum: ["student", "faculty"],
      required: true 
    },
    contact: { type: String },
    designation: { type: String },
    avatarUrl: { type: String },
    avatarPublicId: { type: String },
    avatarPosition: {
      x: { type: Number, default: 50 },
      y: { type: Number, default: 50 }
    },
    avatarScale: { type: Number, default: 1 },
    linkedin: { type: String },
    github: { type: String },
    twitter: { type: String },
    facebook: { type: String },
    mail: { type: String },
    bio: { type: String },
    achievements: [{ type: String }],
    skills: [{ type: String }],
    isActive: { type: Boolean, default: true }
  },
  { 
    timestamps: true,
    collection: "persons"
  }
);

// Compound index for fast lookups
PersonSchema.index({ studentId: 1, email: 1 });
PersonSchema.index({ name: "text" }); // For text search

export const Person: Model<IPerson> =
  (mongoose.models.Person as Model<IPerson>) ||
  mongoose.model<IPerson>("Person", PersonSchema);
