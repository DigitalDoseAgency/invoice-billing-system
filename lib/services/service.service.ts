import { connectDB } from "@/db/mongodb";
import { Service } from "@/models/service";
import { Types } from "mongoose";
import type { ServiceStatus } from "@/models/service";

// ─── Input types ──────────────────────────────────────────────────────────────

export interface CreateServiceInput {
  name: string;
  description?: string;
  status?: ServiceStatus;
}

export type UpdateServiceInput = Partial<CreateServiceInput>;

// ─── Validation helpers ───────────────────────────────────────────────────────

/** Returns an array of missing required field names. */
export function validateCreateInput(data: Record<string, unknown>): string[] {
  const missing: string[] = [];
  if (!data.name) missing.push("name");
  return missing;
}

/** Returns true when id is a valid 24-char Mongoose ObjectId. */
export function isValidObjectId(id: string): boolean {
  return Types.ObjectId.isValid(id);
}

// ─── Service methods ──────────────────────────────────────────────────────────

/** Fetch all services, newest first. */
export async function getAllServices() {
  await connectDB();
  return Service.find({}).sort({ createdAt: -1 }).lean();
}

/** Fetch a single service by its MongoDB ObjectId string. */
export async function getServiceById(id: string) {
  await connectDB();
  return Service.findById(id).lean();
}

/** Create and persist a new service document. */
export async function createService(data: CreateServiceInput) {
  await connectDB();
  const service = new Service(data);
  return service.save();
}

/**
 * Update an existing service (full PUT or partial PATCH).
 * Returns the updated document, or null when the id is not found.
 */
export async function updateService(id: string, data: UpdateServiceInput) {
  await connectDB();
  return Service.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
}

/**
 * Permanently delete a service by id.
 * Returns the deleted document, or null when the id is not found.
 */
export async function deleteService(id: string) {
  await connectDB();
  return Service.findByIdAndDelete(id).lean();
}
