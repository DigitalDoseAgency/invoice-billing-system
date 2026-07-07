import Navbar from "@/components/navbar";
import AppSidebar from "@/components/sidebar";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import React from "react";
import { getSession } from "@/lib/session";
import AdminStoreInitializer from "@/components/auth/AdminStoreInitializer";
import { redirect } from "next/navigation";

export default async function Dashbaordlayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/auth");
  }

  return (
    <TooltipProvider>
      <AdminStoreInitializer admin={session} />
      <SidebarProvider>
        <AppSidebar />
        
        <SidebarInset className="flex flex-col flex-1 min-h-screen">
          <Navbar />
          {/* Page children wrapped in a scrollable container */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
