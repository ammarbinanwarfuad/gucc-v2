import mongoose, { Schema, Document, Model } from "mongoose";

export interface IEventLink {
  label: string;
  url: string;
}

export interface IOtherGuest {
  designation: string;
  name: string;
}

export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  date: Date;
  time?: string;
  location?: string;
  bannerUrl?: string;
  category?: string;
  organizer?: string;
  chiefGuest?: string;
  otherGuestsStructured?: IOtherGuest[];
  otherGuests?: string; // Keep for backward compatibility
  guest?: string; // Keep for backward compatibility
  participantsPresent?: number;
  participantsTotal?: number;
  ticketInfo?: string;
  link?: string;
  links: IEventLink[];
  hasCertificate?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String },
    location: { type: String },
    bannerUrl: { type: String },
    category: { type: String },
    organizer: { type: String, default: "Green University Computer Club" },
    chiefGuest: { type: String },
    otherGuestsStructured: [
      {
        designation: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    otherGuests: { type: String }, // Keep for backward compatibility
    guest: { type: String }, // Keep for backward compatibility
    participantsPresent: { type: Number },
    participantsTotal: { type: Number },
    ticketInfo: { type: String },
    link: { type: String },
    links: [
      {
        label: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
    hasCertificate: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Event: Model<IEvent> =
  (mongoose.models.Event as Model<IEvent>) ||
  mongoose.model<IEvent>("Event", EventSchema);
