"use server";

import { revalidatePath } from "next/cache";
import { updateAdmin } from "@/lib/services/admin.service";
import { createSession, getSession } from "@/lib/session";

export interface AdminResult {
  success: boolean;
  error?: string;
  admin?: {
    id: string;
    adminname: string;
    email: string;
    phonenumber: string;
  };
}

// ── Update Admin action ────────────────────────────────────────────────────────
export async function updateAdminAction(
  _prevState: AdminResult | null,
  formData: FormData,
): Promise<AdminResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    const adminname = formData.get("adminname") as string;
    const email = formData.get("email") as string;
    const phonenumber = formData.get("phonenumber") as string;
    const password = formData.get("password") as string;

    if (!adminname || !email) {
      return { success: false, error: "Name and email are required." };
    }

    if (!phonenumber) {
      return { success: false, error: "Phone number is required." };
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phonenumber)) {
      return { success: false, error: "Phone number must be exactly 10 digits." };
    }

    const updatedAdmin = await updateAdmin(session.adminId, {
      adminname,
      email,
      phonenumber,
      password,
    });

    if (!updatedAdmin) {
      return { success: false, error: "Admin not found." };
    }

    // Refresh the session cookie with the updated info
    await createSession({
      adminId: session.adminId,
      adminname: updatedAdmin.adminname,
      email: updatedAdmin.email,
      phonenumber: updatedAdmin.phonenumber,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    revalidatePath("/settings");

    return {
      success: true,
      admin: {
        id: session.adminId,
        adminname: updatedAdmin.adminname,
        email: updatedAdmin.email,
        phonenumber: updatedAdmin.phonenumber,
      },
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update admin profile";
    return { success: false, error: message };
  }
}
