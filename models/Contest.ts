import mongoose, { Schema, Document, Model } from "mongoose";

export interface IContestTeam {
  name: string;
  members: string[];
  rank?: number;
  achievement?: string;
}

export interface IContestLinks {
  contest?: string;
  problemset?: string;
  standings?: string;
  editorial?: string;
  practice?: string;
}

export interface IContest extends Document {
  title: string;
  slug: string;
  timestamp: Date;
  type: string;
  contestType?: string;
  teams: IContestTeam[];
  links: IContestLinks;
  createdAt: Date;
  updatedAt: Date;
}

const ContestSchema = new Schema<IContest>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    timestamp: { type: Date, required: true },
    type: { type: String, required: true },
    contestType: { type: String },
    teams: [
      {
        name: { type: String, required: true },
        members: { type: [String], default: [] },
        rank: { type: Number },
        achievement: { type: String },
      },
    ],
    links: {
      contest: { type: String },
      problemset: { type: String },
      standings: { type: String },
      editorial: { type: String },
      practice: { type: String },
    },
  },
  { timestamps: true }
);

export const Contest: Model<IContest> =
  (mongoose.models.Contest as Model<IContest>) ||
  mongoose.model<IContest>("Contest", ContestSchema);
