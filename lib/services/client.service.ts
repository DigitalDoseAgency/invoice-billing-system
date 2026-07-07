import { connectDB } from "@/db/mongodb";
import { Client } from "@/models/client";
import { Types } from "mongoose";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ClientAddressInput {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface CreateClientInput {
  name: string;
  email: string;
  phonenumber: string;
  address: ClientAddressInput;
  pannumber?: string;
  gstnumber?: string;
}

export type UpdateClientInput = Partial<CreateClientInput>;

// ─── Validation helpers ───────────────────────────────────────────────────────

/** Returns an array of missing required field names. */
export function validateCreateInput(data: Record<string, unknown>): string[] {
  const required = ["name", "email", "phonenumber", "address"];
  const missing: string[] = [];

  for (const field of required) {
    if (!data[field]) missing.push(field);
  }

  if (data.address && typeof data.address === "object") {
    const addr = data.address as Record<string, unknown>;
    const addressRequired = ["street", "city", "state", "pincode"];
    for (const field of addressRequired) {
      if (!addr[field]) missing.push(`address.${field}`);
    }
  }

  return missing;
}

/** Basic email format check. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Returns true when id is a valid 24-char Mongoose ObjectId. */
export function isValidObjectId(id: string): boolean {
  return Types.ObjectId.isValid(id);
}

// ─── Service methods ──────────────────────────────────────────────────────────

export async function getClients() {
  const res = await fetch("/api/clients");

  return res.json();
}
/** Fetch all clients, newest first. */
export async function getAllClients() {
  await connectDB();
  return Client.find({}).sort({ createdAt: -1 }).lean();
}

/** Fetch a single client by its MongoDB ObjectId string. */
export async function getClientById(id: string) {
  await connectDB();
  return Client.findById(id).lean();
}

/** Create and persist a new client document. */
export async function createClient(data: CreateClientInput) {
  await connectDB();
  const client = new Client(data);
  return client.save();
}

/**
 * Update an existing client (full PUT or partial PATCH).
 * Returns the updated document, or null when the id is not found.
 */
export async function updateClient(id: string, data: UpdateClientInput) {
  await connectDB();
  return Client.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
}

/**
 * Permanently delete a client by id.
 * Returns the deleted document, or null when the id is not found.
 *
 * Note: The Client model does not contain an `isDeleted` flag, so this
 * performs a hard delete. If soft-delete behaviour is required in the future,
 * add an `isDeleted: Boolean` field to the Mongoose schema and update this
 * function accordingly.
 */
export async function deleteClient(id: string) {
  await connectDB();
  return Client.findByIdAndDelete(id).lean();
}
