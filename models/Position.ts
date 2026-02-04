import mongoose, { Schema, Document, Model, Types } from "mongoose";
import "./Person"; // Ensure Person model is registered

// Position represents a role held by a person in a specific year
export interface IPosition extends Document {
  personId: Types.ObjectId;  // Reference to Person
  year: string;
  position: string;          // e.g., "President", "Vice-President"
  divisionKey?: string;      // e.g., "gucc", "vgs", "city", "permanent"
  divisionLabel?: string;    // e.g., "GUCC", "VGS"
  
  // Order for display (lower = higher priority)
  displayOrder?: number;
  
  // Tenure period
  startDate?: Date;
  endDate?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

const PositionSchema = new Schema<IPosition>(
  {
    personId: { 
      type: Schema.Types.ObjectId, 
      ref: "Person",
      required: true,
      index: true 
    },
    year: { 
      type: String, 
      required: true,
      index: true 
    },
    position: { type: String, required: true },
    divisionKey: { type: String, index: true },
    divisionLabel: { type: String },
    displayOrder: { type: Number, default: 999 },
    startDate: { type: Date },
    endDate: { type: Date }
  },
  { 
    timestamps: true,
    collection: "positions"
  }
);

// Compound indexes for efficient queries
PositionSchema.index({ year: 1, divisionKey: 1 });
PositionSchema.index({ personId: 1, year: 1 });
PositionSchema.index({ year: 1, position: 1 });

// Prevent duplicate positions for same person in same year/division
PositionSchema.index(
  { personId: 1, year: 1, divisionKey: 1, position: 1 },
  { unique: true }
);

export const Position: Model<IPosition> =
  (mongoose.models.Position as Model<IPosition>) ||
  mongoose.model<IPosition>("Position", PositionSchema);
