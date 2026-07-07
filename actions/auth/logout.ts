"use server";

import { destroySession } from "@/lib/session";

export async function logoutAction(): Promise<{ success: boolean }> {
  try {
    await destroySession();
    return { success: true };
  } catch (error) {
    console.error("[logoutAction] Error destroying session:", error);
    return { success: false };
  }
}
