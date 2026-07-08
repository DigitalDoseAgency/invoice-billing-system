"use server";

import { revalidatePath } from "next/cache";
import {
  createClient,
  updateClient,
  deleteClient,
  isValidEmail,
} from "@/lib/services/client.service";
import { getSession } from "@/lib/session";

export interface ClientResult {
  success: boolean;
  error?: string;
}

// ── Validation helper ────────────────────────────────────────────────────────
function validateAndSanitizeClientInput(formData: FormData) {
  const name = (formData.get("name") as string || "").trim();
  const email = (formData.get("email") as string || "").trim().toLowerCase();
  const phonenumber = (formData.get("phonenumber") as string || "").trim();
  const rawGst = (formData.get("gstnumber") as string || "").trim().toUpperCase();
  const rawPan = (formData.get("pannumber") as string || "").trim().toUpperCase();

  const street = (formData.get("street") as string || "").trim();
  const city = (formData.get("city") as string || "").trim();
  const state = (formData.get("state") as string || "").trim();
  const pincode = (formData.get("pincode") as string || "").trim();

  // Basic check for required fields
  if (!name || !email || !phonenumber || !rawPan || !street || !city || !state || !pincode) {
    throw new Error("Please fill in all required fields.");
  }

  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(phonenumber)) {
    throw new Error("Phone number must be exactly 10 digits.");
  }

  if (!isValidEmail(email)) {
    throw new Error("Invalid billing email format.");
  }

  // PAN format: 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(rawPan)) {
    throw new Error("Invalid PAN number format (should be like ABCDE1234F).");
  }

  // GST format: 2 digits, 10 chars (PAN), 1 alphanumeric, 1 Z, 1 alphanumeric (e.g. 27ABCDE1234F1Z5)
  if (rawGst) {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstRegex.test(rawGst)) {
      throw new Error("Invalid GST number format.");
    }
  }

  return {
    name,
    email,
    phonenumber,
    // Store empty strings as undefined to avoid Mongoose unique constraint collision
    gstnumber: rawGst || undefined,
    pannumber: rawPan || undefined,
    address: {
      street,
      city,
      state,
      pincode,
    },
  };
}

// ── Create ────────────────────────────────────────────────────────────────────
export async function createClientAction(
  _prevState: ClientResult | null,
  formData: FormData,
): Promise<ClientResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    const data = validateAndSanitizeClientInput(formData);

    await createClient(data);
    revalidatePath("/clients");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create client";
    return { success: false, error: message };
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
export async function updateClientAction(
  id: string,
  _prevState: ClientResult | null,
  formData: FormData,
): Promise<ClientResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    if (!id) {
      return { success: false, error: "Client ID is required for update." };
    }

    const data = validateAndSanitizeClientInput(formData);

    const updated = await updateClient(id, data);
    if (!updated) return { success: false, error: "Client not found" };

    revalidatePath("/clients");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update client";
    return { success: false, error: message };
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────
export async function deleteClientAction(id: string): Promise<ClientResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    if (!id) {
      return { success: false, error: "Client ID is required." };
    }

    const deleted = await deleteClient(id);
    if (!deleted) return { success: false, error: "Client not found" };

    revalidatePath("/clients");
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete client";
    return { success: false, error: message };
  }
}
