import mongoose from "mongoose";
import dns from "dns";

// Fix Node.js DNS resolution issues (e.g. querySrv ECONNREFUSED/ETIMEOUT) in some Windows / network setups.
// Note: We put Google DNS (8.8.8.8/8.8.4.4) first and avoid Cloudflare DNS (1.1.1.1) as it is often blocked or throttled on some ISPs (like JioFiber).
try {
  const currentServers = dns.getServers();
  dns.setServers(["8.8.8.8", "8.8.4.4", ...currentServers]);
} catch (e) {
  console.warn("Failed to set public DNS servers, falling back to default:", e);
}

// Custom DNS lookup function that forces the MongoDB driver to resolve hostnames via dns.resolve4
// (respecting dns.setServers) instead of falling back to default OS resolver (which fails on JioFiber).
const customLookup = (
  hostname: string,
  options: any,
  callback: any
) => {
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
      lookup: customLookup, // Force custom lookup using public DNS servers
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => m);
  }

  cached.conn = await cached.promise;

  return cached.conn;
}