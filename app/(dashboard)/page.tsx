import React from "react";
import { getAllInvoices } from "@/lib/services/invoice.service";
import DashboardOverview, {
  type DashboardInvoice,
  type DashboardStats,
} from "@/components/dashboard/DashboardOverview";
import type { IClient } from "@/models/client";

export const metadata = {
  title: "Overview | Invoice Generator",
  description: "Monitor invoices, payments, and client activities.",
};

export default async function DashboardPage() {
  const rawInvoices = await getAllInvoices();
  const now = new Date();

  // ── Calculate Counts ──
  const totalCount = rawInvoices.length;
  const paidCount = rawInvoices.filter((inv) => inv.status === "Paid").length;
  const pendingCount = rawInvoices.filter((inv) => inv.status === "Pending").length;
  const overdueCount = rawInvoices.filter(
    (inv) => inv.status === "Pending" && new Date(inv.due_date) < now
  ).length;

  // ── Recent Invoices ──
  // Extract up to 5 of the latest invoices (rawInvoices is already sorted by createdAt: -1)
  const recentRaw = rawInvoices.slice(0, 5);
  const recentInvoices: DashboardInvoice[] = recentRaw.map((inv) => {
    const isOverdue =
      new Date(inv.due_date) < now && inv.status === "Pending";
    const status: "Paid" | "Pending" | "Overdue" =
      inv.status === "Paid" ? "Paid" : isOverdue ? "Overdue" : "Pending";

    const dateFormatted = new Date(inv.invoice_date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );

    const client = inv.company as unknown as IClient | null;

    return {
      id: (inv._id as { toString(): string }).toString(),
      invoiceNo: inv.invoice_no,
      clientName: client?.name ?? "Unknown Client",
      amount: inv.amount,
      gstAmount: inv.gst_amount ?? 0,
      status,
      date: dateFormatted,
    };
  });

  const stats: DashboardStats = {
    totalCount,
    paidCount,
    pendingCount,
    overdueCount,
  };

  return <DashboardOverview recentInvoices={recentInvoices} stats={stats} />;
}
