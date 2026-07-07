"use server";

import { revalidatePath } from "next/cache";
import {
  createService,
  updateService,
  deleteService,
} from "@/lib/services/service.service";
import { getSession } from "@/lib/session";

export interface ServiceResult {
  success: boolean;
  error?: string;
}

// ── Validation helper ────────────────────────────────────────────────────────
function validateAndSanitizeServiceInput(formData: FormData) {
  const name = (formData.get("name") as string || "").trim();
  const description = (formData.get("description") as string || "").trim();
  const status = (formData.get("status") as "Active" | "Inactive" || "Active");

  if (!name) {
    throw new Error("Service name is required.");
  }

  if (status !== "Active" && status !== "Inactive") {
    throw new Error("Invalid service status.");
  }

  return {
    name,
    description,
    status,
  };
}

// ── Create ────────────────────────────────────────────────────────────────────
export async function createServiceAction(
  _prevState: ServiceResult | null,
  formData: FormData,
): Promise<ServiceResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    const data = validateAndSanitizeServiceInput(formData);

    await createService(data);
    revalidatePath("/services");
    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to create service";
    return { success: false, error: message };
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
export async function updateServiceAction(
  id: string,
  _prevState: ServiceResult | null,
  formData: FormData,
): Promise<ServiceResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    if (!id) {
      return { success: false, error: "Service ID is required for update." };
    }

    const data = validateAndSanitizeServiceInput(formData);

    const updated = await updateService(id, data);
    if (!updated) return { success: false, error: "Service not found" };

    revalidatePath("/services");
    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update service";
    return { success: false, error: message };
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────
export async function deleteServiceAction(
  id: string,
): Promise<ServiceResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    if (!id) {
      return { success: false, error: "Service ID is required." };
    }

    const deleted = await deleteService(id);
    if (!deleted) return { success: false, error: "Service not found" };

    revalidatePath("/services");
    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to delete service";
    return { success: false, error: message };
  }
}
