/**
 * Seed script — inserts one admin document into MongoDB.
 * Run with:  node scripts/seed-admin.mjs
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import dns from "dns";

// Fix Node.js DNS resolution issues (e.g. querySrv ECONNREFUSED/ETIMEOUT) in some Windows / network setups.
// We put Google DNS (8.8.8.8/8.8.4.4) first and avoid Cloudflare DNS (1.1.1.1) as it is often blocked or throttled on some ISPs (like JioFiber).
try {
  const currentServers = dns.getServers();
  dns.setServers(["8.8.8.8", "8.8.4.4", ...currentServers]);
} catch (e) {
  console.warn("Failed to set public DNS servers, falling back to default:", e);
}

// Custom DNS lookup function that forces the MongoDB driver to resolve hostnames via dns.resolve4
// (respecting dns.setServers) instead of falling back to default OS resolver (which fails on JioFiber).
const customLookup = (hostname, options, callback) => {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }

  dns.resolve4(hostname, (err, addresses) => {
    if (err || !addresses || addresses.length === 0) {
      dns.lookup(hostname, options, callback);
      return;
    }

    if (options.all) {
      const results = addresses.map((addr) => ({ address: addr, family: 4 }));
      callback(null, results);
    } else {
      callback(null, addresses[0], 4);
    }
  });
};

// Load .env and .env.local from project root
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, "../.env") });
dotenv.config({ path: resolve(__dirname, "../.env.local") });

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
    await mongoose.connect(MONGODB_URI, { lookup: customLookup });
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
