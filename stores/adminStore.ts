import { create } from "zustand";
import { persist } from "zustand/middleware";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AdminState {
  /** Logged-in admin's MongoDB _id (string) */
  id: string | null;
  adminname: string | null;
  email: string | null;
  phonenumber: string | null;
  /** Whether an admin session is currently active */
  isAuthenticated: boolean;
}

interface AdminActions {
  /** Call this after a successful login to hydrate the store */
  setAdmin: (admin: Omit<AdminState, "isAuthenticated">) => void;
  /** Call this on logout to clear all admin state */
  clearAdmin: () => void;
}

// ── Initial state ─────────────────────────────────────────────────────────────

const initialState: AdminState = {
  id: null,
  adminname: null,
  email: null,
  phonenumber: null,
  isAuthenticated: false,
};

// ── Store ─────────────────────────────────────────────────────────────────────

/**
 * Zustand store that holds the currently authenticated admin's profile.
 *
 * Uses the `persist` middleware so state survives page refreshes via
 * `localStorage`. The session cookie (set by the server action) is the
 * authoritative auth signal; this store is for quick client-side reads
 * (e.g. displaying the admin name in the navbar).
 */
export const useAdminStore = create<AdminState & AdminActions>()(
  persist(
    (set) => ({
      ...initialState,

      setAdmin: ({ id, adminname, email, phonenumber }) =>
        set({
          id,
          adminname,
          email,
          phonenumber,
          isAuthenticated: true,
        }),

      clearAdmin: () => set({ ...initialState }),
    }),
    {
      name: "dd-admin-session", // localStorage key
      // Only persist identity fields, not actions
      partialize: (state) => ({
        id: state.id,
        adminname: state.adminname,
        email: state.email,
        phonenumber: state.phonenumber,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
