require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const SAMPLE_USERS = [
  {
    name: "Aarav Sharma",
    email: "student@hostel.com",
    password: "password123",
    role: "student",
    phone: "9876543210",
    hostelBlock: "Block A",
    roomNumber: "204",
    enrollmentId: "24CSEDS042",
  },
  {
    name: "Dr. Rajesh Verma",
    email: "warden@hostel.com",
    password: "password123",
    role: "warden",
    phone: "9811223344",
    hostelBlock: "Block A & B",
  },
  {
    name: "Ramesh Kumar",
    email: "staff@hostel.com",
    password: "password123",
    role: "staff",
    phone: "9822334455",
    specialization: "Plumbing & Water Seepage",
  },
  {
    name: "Suresh Patel",
    email: "electrical@hostel.com",
    password: "password123",
    role: "staff",
    phone: "9833445566",
    specialization: "Electrical & Internet Fittings",
  },
];

const seedUsers = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    for (const userData of SAMPLE_USERS) {
      const existing = await User.findOne({ email: userData.email });
      if (!existing) {
        await User.create(userData);
        console.log(`Created ${userData.role}: ${userData.email}`);
      } else {
        console.log(`Already exists (${userData.role}): ${userData.email}`);
      }
    }

    console.log("\nSample Test Accounts (Password for all: password123):");
    console.log("  Student : student@hostel.com");
    console.log("  Warden  : warden@hostel.com");
    console.log("  Staff 1 : staff@hostel.com (Plumbing & Water Seepage)");
    console.log("  Staff 2 : electrical@hostel.com (Electrical & Internet Fittings)");

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedUsers();
