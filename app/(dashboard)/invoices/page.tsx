import { getAllInvoices } from "@/lib/services/invoice.service";
import { InvoicesView, type InvoiceRow } from "@/components/invoice/InvoicesView";
import type { IClient } from "@/models/client";
import type { IService } from "@/models/service";

export const metadata = {
  title: "Invoices | Invoice Generator",
  description: "View, filter, and track billing details and payments status.",
};

export default async function InvoicesPage() {
  const rawInvoices = await getAllInvoices();

  // ── Map DB invoices → UI InvoiceRow ─────────────────────────────────────────
  const invoices: InvoiceRow[] = rawInvoices.map((inv) => {
    // Determine display status based on saved database status and due date
    const isOverdue = new Date(inv.due_date) < new Date() && inv.status === "Pending";
    const status: "Paid" | "Pending" | "Overdue" =
      inv.status === "Paid"
        ? "Paid"
        : isOverdue
        ? "Overdue"
        : "Pending";

    // Format dates
    const dateFormatted = new Date(inv.invoice_date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const dueDateFormatted = new Date(inv.due_date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    // Handle populated references safely
    const client = inv.company as unknown as IClient | null;
    const service = inv.service as unknown as IService | null;

    return {
      id: (inv._id as { toString(): string }).toString(),
      invoiceNo: inv.invoice_no,
      clientName: client?.name ?? "Unknown Client",
      clientEmail: client?.email ?? "",
      serviceName: service?.name ?? "General Service",
      amount: inv.amount,
      gstAmount: inv.gst_amount ?? 0,
      advanceAmount: inv.advance_amount ?? 0,
      dueAmount: inv.due_amount ?? 0,
      status,
      dueDate: dueDateFormatted,
      date: dateFormatted,
    };
  });

  return <InvoicesView initialInvoices={invoices} />;
}
