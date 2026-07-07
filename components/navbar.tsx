"use client";

import { usePathname, useRouter } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useAdminStore } from "@/stores/adminStore";
import { logoutAction } from "@/actions/auth/logout";

// ── Page title map ─────────────────────────────────────────────────────────────
const pageTitles: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Dashboard",
    description: "Welcome back! Here's your invoice overview.",
  },
  "/invoices": {
    title: "Invoices",
    description: "Manage and track all your invoices.",
  },
  "/clients": {
    title: "Clients",
    description: "View and manage your client list.",
  },
  "/services": {
    title: "Services",
    description: "View and manage your billable services.",
  },
  "/settings": {
    title: "Settings",
    description: "Configure your account and preferences.",
  },
};

// ── Navbar ────────────────────────────────────────────────────────────────────
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const clearAdmin = useAdminStore((s) => s.clearAdmin);

  const handleLogout = async () => {
    await logoutAction();
    clearAdmin();
    router.refresh();
    router.push("/auth");
  };

  const page = pageTitles[pathname] ?? {
    title: "DigitalDose",
    description: "Invoice Manager",
  };

  return (
    <header className="sticky top-0 z-30 flex py-3 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/95 md:px-6">
      {/* ── Left: Trigger + Page Title ── */}
      <div className="flex items-center gap-3 min-w-0">
        <SidebarTrigger className="-ml-1 shrink-0" size="lg" />

        {/* Divider */}
        <span className="h-7 w-px bg-zinc-200 dark:bg-zinc-700 shrink-0" />

        {/* Page title */}
        <div className="min-w-0 pb-1">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50 truncate">
            {page.title}
          </h2>
          <p className=" text-zinc-400 leading-none  hidden md:block">
            {page.description}
          </p>
        </div>
      </div>

      {/* ── Right: Logout Button Only ── */}
      <div className="flex items-center shrink-0">
        <Button
          variant="ghost"
          size="lg"
          className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 gap-1.5"
          onClick={handleLogout}
        >
          <LogOut className="size-4 shrink-0" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
