/**
 * Seed script — inserts one admin document into MongoDB.
 * Run with:  node scripts/seed-admin.mjs
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

// Load .env from project root
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌  MONGODB_URI is not set in .env");
  process.exit(1);
}

// ── Admin schema (inline — avoids transpiling TS) ─────────────────────────────
const adminSchema = new mongoose.Schema(
  {
    adminname:   { type: String, required: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:    { type: String, required: true },
    phonenumber: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

const Admin =
  mongoose.models.Admin || mongoose.model("Admin", adminSchema);

// ── Seed data ─────────────────────────────────────────────────────────────────
const SEED = {
  adminname:   "Admin",
  email:       "admin@gmail.com",
  password:    "admin123",
  phonenumber: "+91 00000 00000",
};

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅  Connected to MongoDB");

    // Check if admin already exists
    const existing = await Admin.findOne({ email: SEED.email });
    if (existing) {
      console.log(`ℹ️   Admin with email "${SEED.email}" already exists — skipping.`);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(SEED.password, 12);

    await Admin.create({
      adminname:   SEED.adminname,
      email:       SEED.email,
      password:    hashedPassword,
      phonenumber: SEED.phonenumber,
    });

    console.log("🌱  Admin seeded successfully!");
    console.log(`    Email    : ${SEED.email}`);
    console.log(`    Password : ${SEED.password}  (stored as bcrypt hash)`);
  } catch (err) {
    console.error("❌  Seed failed:", err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌  Disconnected from MongoDB");
  }
}

seed();
