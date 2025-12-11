// Load environment variables FIRST before any other imports
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { dbConnect } from "../lib/db/mongoose";
import { Collaboration } from "../models/Collaboration";

async function migrateCollaborations() {
  try {
    await dbConnect();
    console.log("Connected to database");

    // Update all existing collaborations to have isFeatured field if they don't have it
    const result = await Collaboration.updateMany(
      { isFeatured: { $exists: false } },
      { $set: { isFeatured: false } }
    );

    console.log(`Migration complete. Updated ${result.modifiedCount} collaborations.`);
    
    // List all collaborations to verify
    const allCollabs = await Collaboration.find({});
    console.log("\nAll collaborations:");
    allCollabs.forEach((collab) => {
      console.log(`- ${collab.name}: isFeatured = ${collab.isFeatured}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrateCollaborations();
