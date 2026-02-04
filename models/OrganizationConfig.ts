import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDivisionConfig {
  key: string;           // e.g., "gucc", "vgs", "city", "permanent"
  label: string;         // Display name: "GUCC", "VGS", "City Campus"
  order: number;         // For sorting tabs
  isDefault?: boolean;   // Default active tab
}

export interface IOrganizationConfig extends Document {
  year: string;
  type: "simple" | "campuses" | "wings";
  divisions: IDivisionConfig[];
  createdAt: Date;
  updatedAt: Date;
}

const DivisionConfigSchema = new Schema<IDivisionConfig>({
  key: { type: String, required: true },
  label: { type: String, required: true },
  order: { type: Number, required: true },
  isDefault: { type: Boolean, default: false }
}, { _id: false });

const OrganizationConfigSchema = new Schema<IOrganizationConfig>(
  {
    year: { 
      type: String, 
      required: true, 
      unique: true,
      index: true 
    },
    type: { 
      type: String, 
      enum: ["simple", "campuses", "wings"],
      required: true 
    },
    divisions: [DivisionConfigSchema]
  },
  { 
    timestamps: true,
    collection: "organization_configs"
  }
);

export const OrganizationConfig: Model<IOrganizationConfig> =
  (mongoose.models.OrganizationConfig as Model<IOrganizationConfig>) ||
  mongoose.model<IOrganizationConfig>("OrganizationConfig", OrganizationConfigSchema);
