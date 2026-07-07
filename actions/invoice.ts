"use server";

import { revalidatePath } from "next/cache";
import { getAllClients } from "@/lib/services/client.service";
import { getAllServices } from "@/lib/services/service.service";
import { getSession } from "@/lib/session";
import { createInvoice, updateInvoiceStatus } from "@/lib/services/invoice.service";

export interface InvoiceResult {
  success: boolean;
  error?: string;
}

export interface InvoiceMetadata {
  clients: { id: string; name: string }[];
  services: { id: string; name: string }[];
  error?: string;
}

export async function getInvoiceMetadataAction(): Promise<InvoiceMetadata> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { clients: [], services: [], error: "Unauthorized. Please log in again." };
    }

    const [clients, services] = await Promise.all([
      getAllClients(),
      getAllServices(),
    ]);

    return {
      clients: clients.map((c) => ({
        id: (c._id as { toString(): string }).toString(),
        name: c.name,
      })),
      services: services.map((s) => ({
        id: (s._id as { toString(): string }).toString(),
        name: s.name,
      })),
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load metadata";
    return { clients: [], services: [], error: message };
  }
}

export async function createInvoiceAction(
  _prevState: InvoiceResult | null,
  formData: FormData,
): Promise<InvoiceResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    const companyId = formData.get("companyId") as string;
    const serviceId = formData.get("serviceId") as string;
    const dueDateStr = formData.get("dueDate") as string;
    const amountStr = formData.get("amount") as string;
    const gstStr = formData.get("gst") as string;
    const advanceAmountStr = formData.get("advanceAmount") as string;
    const description = (formData.get("description") as string || "").trim();
    const paymentMethod = formData.get("paymentMethod") as "cash" | "online";

    // Simple validation
    if (!companyId || !serviceId || !dueDateStr || !amountStr || !paymentMethod) {
      return { success: false, error: "Please fill in all required fields." };
    }

    const amount = parseFloat(amountStr);
    const gst = parseFloat(gstStr) || 0;
    const advance_amount = parseFloat(advanceAmountStr) || 0;

    if (isNaN(amount) || amount < 0) {
      return { success: false, error: "Amount must be a positive number." };
    }
    if (isNaN(gst) || gst < 0) {
      return { success: false, error: "GST must be a non-negative number." };
    }
    if (isNaN(advance_amount) || advance_amount < 0) {
      return { success: false, error: "Advance amount must be a non-negative number." };
    }

    const gst_amount = amount * (gst / 100);
    const total_amount = amount + gst_amount;
    const due_amount = Math.max(0, total_amount - advance_amount);

    const statusForm = formData.get("status") as "Paid" | "Pending";
    const status = statusForm || (due_amount <= 0 ? "Paid" : "Pending");

    if (paymentMethod !== "cash" && paymentMethod !== "online") {
      return { success: false, error: "Invalid payment method." };
    }

    await createInvoice({
      company: companyId,
      service: serviceId,
      desc: description,
      invoice_date: new Date(), // Always current date at save time
      due_date: new Date(dueDateStr),
      amount,
      gst,
      gst_amount,
      advance_amount,
      due_amount,
      payment_method: paymentMethod,
      status,
    });

    revalidatePath("/invoices");
    revalidatePath("/");

    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to create invoice";
    return { success: false, error: message };
  }
}

export async function updateInvoiceStatusAction(
  id: string,
  status: "Paid" | "Pending",
): Promise<InvoiceResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    if (!id) {
      return { success: false, error: "Invoice ID is required." };
    }

    if (status !== "Paid" && status !== "Pending") {
      return { success: false, error: "Invalid status value." };
    }

    const updated = await updateInvoiceStatus(id, status);
    if (!updated) return { success: false, error: "Invoice not found." };

    revalidatePath("/invoices");
    revalidatePath("/");
    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to update invoice status";
    return { success: false, error: message };
  }
}
