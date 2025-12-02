import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.model.js";

dotenv.config();

const seedUsers = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/library_management"
    );

    console.log("✓ MongoDB connected");

    // Clear existing users
    await User.deleteMany({});
    console.log("✓ Cleared existing users");

    // Create default users
    const users = [
      {
        username: "adm",
        password: "adm",
        isAdmin: true,
        isActive: true,
      },
      {
        username: "user",
        password: "user",
        isAdmin: false,
        isActive: true,
      },
    ];

    await User.insertMany(users);
    console.log("✓ Default users created:");
    console.log("  - Admin: username=adm, password=adm");
    console.log("  - User: username=user, password=user");

    process.exit(0);
  } catch (error) {
    console.error("✗ Error seeding database:", error);
    process.exit(1);
  }
};

seedUsers();
