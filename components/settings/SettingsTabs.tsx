"use client";

import { useState } from "react";
import { CompanyForm, type CompanyData } from "./CompanyForm";
import { AdminForm, type AdminData } from "./AdminForm";
import { DesktopForm } from "./DesktopForm";
import { Building2, User, Monitor } from "lucide-react";

interface SettingsTabsProps {
  companyData: CompanyData | null;
  adminData: AdminData | null;
}

export function SettingsTabs({ companyData, adminData }: SettingsTabsProps) {
  const [activeTab, setActiveTab] = useState<"company" | "admin" | "desktop">("company");

  return (
    <div className="space-y-6">
      {/* ── Tabs Navigation ── */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => setActiveTab("company")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === "company"
              ? "border-primary text-primary"
              : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <Building2 className="size-4" />
          Company Details
        </button>
        <button
          onClick={() => setActiveTab("admin")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === "admin"
              ? "border-primary text-primary"
              : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <User className="size-4" />
          Admin Settings
        </button>
        <button
          onClick={() => setActiveTab("desktop")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${
            activeTab === "desktop"
              ? "border-primary text-primary"
              : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <Monitor className="size-4" />
          Desktop Integration
        </button>
      </div>

      {/* ── Tabs Content ── */}
      <div className="transition-all duration-200">
        {activeTab === "company" && (
          <CompanyForm initialData={companyData} />
        )}
        {activeTab === "admin" && adminData && (
          <AdminForm initialData={adminData} />
        )}
        {activeTab === "desktop" && (
          <DesktopForm />
        )}
      </div>
    </div>
  );
}
