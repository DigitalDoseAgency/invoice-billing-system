"use client";

import { useEffect } from "react";
import { useAdminStore } from "@/stores/adminStore";

interface AdminStoreInitializerProps {
  admin: {
    adminId: string;
    adminname: string;
    email: string;
    phonenumber: string;
  } | null;
}

export default function AdminStoreInitializer({ admin }: AdminStoreInitializerProps) {
  // Sync state during render to avoid layout shifts or hydration flashes
  if (typeof window !== "undefined") {
    const state = useAdminStore.getState();
    const targetId = admin?.adminId ?? null;
    if (state.id !== targetId) {
      useAdminStore.setState({
        id: targetId,
        adminname: admin?.adminname ?? null,
        email: admin?.email ?? null,
        phonenumber: admin?.phonenumber ?? null,
        isAuthenticated: !!admin,
      });
    }
  }

  // Handle updates when the server re-renders the layout with new data
  const id = useAdminStore((s) => s.id);
  const adminname = useAdminStore((s) => s.adminname);
  const email = useAdminStore((s) => s.email);
  const phonenumber = useAdminStore((s) => s.phonenumber);
  const isAuthenticated = useAdminStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (admin) {
      if (
        id !== admin.adminId ||
        adminname !== admin.adminname ||
        email !== admin.email ||
        phonenumber !== admin.phonenumber ||
        !isAuthenticated
      ) {
        useAdminStore.setState({
          id: admin.adminId,
          adminname: admin.adminname,
          email: admin.email,
          phonenumber: admin.phonenumber,
          isAuthenticated: true,
        });
      }
    } else if (isAuthenticated) {
      useAdminStore.setState({
        id: null,
        adminname: null,
        email: null,
        phonenumber: null,
        isAuthenticated: false,
      });
    }
  }, [admin, id, adminname, email, phonenumber, isAuthenticated]);

  return null;
}
