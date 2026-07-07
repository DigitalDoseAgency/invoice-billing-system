"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  ChevronRight,
  Settings,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
} from "@/components/ui/sidebar";

// ── Nav Config ────────────────────────────────────────────────────────────────
interface NavItem {
  label: string;
  icon: LucideIcon;
  href: string;
  badge?: string;
}

const navMain: NavItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/",
  },
  {
    label: "Invoices",
    icon: FileText,
    href: "/invoices",
  },
  {
    label: "Clients",
    icon: Users,
    href: "/clients",
  },
  {
    label: "Services",
    icon: Briefcase,
    href: "/services",
  },
  {
    label: "Settings",
    icon: Settings,
    href: "/settings",
  },
];

// ── AppSidebar ────────────────────────────────────────────────────────────────
export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      {/* ── Brand Header ── */}
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 px-2 py-1">
          {/* Logo mark */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white text-sm font-black shadow-sm shadow-primary/30">
            DD
          </div>
          {/* Brand name — hidden when sidebar is collapsed */}
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-black tracking-tight text-zinc-900 dark:text-zinc-50 leading-none">
              Digital<span className="text-primary">Dose</span>
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* ── Main Nav ── */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navMain.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.label}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.label}
                      className="group/btn"
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4 shrink-0" />
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <SidebarMenuBadge className="group-data-[collapsible=icon]:hidden">
                            {item.badge}
                          </SidebarMenuBadge>
                        )}
                        {isActive && (
                          <ChevronRight className="size-3 text-sidebar-accent-foreground opacity-60 group-data-[collapsible=icon]:hidden" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
