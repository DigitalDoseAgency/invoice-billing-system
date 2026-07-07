"use server";

import bcrypt from "bcryptjs";
import { connectDB } from "@/db/mongodb";
import { Admin } from "@/models/admin";
import { createSession } from "@/lib/session";

// ── Return type ───────────────────────────────────────────────────────────────

export interface LoginResult {
  success: boolean;
  error?: string;
  /** Returned only on success — used to hydrate the Zustand store client-side */
  admin?: {
    id: string;
    adminname: string;
    email: string;
    phonenumber: string;
  };
}

// ── Action ────────────────────────────────────────────────────────────────────

export async function loginAction(
  _prevState: LoginResult | null,
  formData: FormData,
): Promise<LoginResult> {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const password = formData.get("password")?.toString();

  // ── Basic validation ───────────────────────────────────────────────────────
  if (!email || !password) {
    return { success: false, error: "Both email and password are required." };
  }

  try {
    // ── Connect to DB ──────────────────────────────────────────────────────
    await connectDB();

    // ── Look up admin by email ─────────────────────────────────────────────
    const admin = await Admin.findOne({ email }).lean();

    if (!admin) {
      // Use a generic message to avoid leaking whether the email exists
      return { success: false, error: "Invalid email or password." };
    }

    // ── Compare password hash ──────────────────────────────────────────────
    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (!passwordMatch) {
      return { success: false, error: "Invalid email or password." };
    }

    // ── Create server-side session cookie ──────────────────────────────────
    const adminId = (admin._id as { toString(): string }).toString();

    await createSession({
      adminId,
      adminname: admin.adminname,
      email: admin.email,
      phonenumber: admin.phonenumber,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    // ── Return admin data for Zustand hydration ────────────────────────────
    return {
      success: true,
      admin: {
        id: adminId,
        adminname: admin.adminname,
        email: admin.email,
        phonenumber: admin.phonenumber,
      },
    };
  } catch (err: unknown) {
    console.error("[loginAction] Error:", err);
    return {
      success: false,
      error: "An unexpected error occurred. Please try again.",
    };
  }
}
