import mongoose, { Schema, Document, Model } from "mongoose";

// Executive Year just holds configuration, not actual data
export interface IExecutive extends Document {
  year: string;
  organizationType: "simple" | "campuses" | "wings";
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  lastModifiedBy?: string;
}

const ExecutiveSchema = new Schema<IExecutive>(
  {
    year: { 
      type: String, 
      required: true, 
      unique: true,
      index: true 
    },
    organizationType: { 
      type: String, 
      enum: ["simple", "campuses", "wings"],
      required: true,
      default: "simple"
    },
    createdBy: { type: String },
    lastModifiedBy: { type: String }
  },
  { 
    timestamps: true,
    collection: "executives"
  }
);

export const Executive: Model<IExecutive> =
  (mongoose.models.Executive as Model<IExecutive>) ||
  mongoose.model<IExecutive>("Executive", ExecutiveSchema);
