import dotenv from "dotenv";
import path from "path";

// Load environment variables FIRST before any other imports
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function seedSuperadmin() {
  // Dynamic imports after dotenv is loaded
  const { dbConnect } = await import("../lib/db/mongoose");
  const { User } = await import("../models/User");
  const bcrypt = await import("bcrypt");
  try {
    console.log("👤 Creating superadmin user...");
    
    await dbConnect();
    console.log("✅ Connected to MongoDB");

    const email = process.env.SUPERADMIN_EMAIL;
    const password = process.env.SUPERADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD must be set in environment variables");
    }

    // Check if superadmin already exists
    const existingAdmin = await User.findOne({ email });
    if (existingAdmin) {
      console.log("⚠️  Superadmin already exists with email:", email);
      process.exit(0);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create superadmin
    await User.create({
      email,
      name: "Super Admin",
      passwordHash,
      roles: ["superadmin"],
    });

    console.log("🎉 Superadmin created successfully!");
    console.log("📧 Email:", email);
    console.log("⚠️  Please change the password after first login!");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating superadmin:", error);
    process.exit(1);
  }
}

seedSuperadmin();
