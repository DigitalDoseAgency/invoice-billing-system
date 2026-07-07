import mongoose from "mongoose";
import dns from "dns";

// Fix Node.js DNS resolution issues (e.g. querySrv ECONNREFUSED) in some Windows / network setups
try {
  const currentServers = dns.getServers();
  dns.setServers(["1.1.1.1", "8.8.8.8", ...currentServers]);
} catch (e) {
  console.warn("Failed to set public DNS servers, falling back to default:", e);
}

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Missing MongoDB URI");
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

let cached: MongooseCache = (global as { mongoose?: MongooseCache }).mongoose!;

if (!cached) {
  cached = (global as { mongoose?: MongooseCache }).mongoose = {
    conn: null,
    promise: null,
  };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Cap pool size to prevent connection exhaustion in serverless environments
      serverSelectionTimeoutMS: 5000, // Fail fast if MongoDB connection is slow
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => m);
  }

  cached.conn = await cached.promise;

  return cached.conn;
}