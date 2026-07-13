import mongoose from "mongoose";

export interface SyncInvoiceInput {
  _id: mongoose.Types.ObjectId;
  invoice_no: string;
  company?: {
    name: string;
    email: string;
    phonenumber?: string;
    gstnumber?: string;
  };
  service?: {
    name: string;
  };
  desc?: string;
  invoice_date?: Date;
  due_date?: Date;
  amount?: number;
  payment_method?: "cash" | "online";
  gst?: number;
  gst_amount?: number;
  advance_amount?: number;
  due_amount?: number;
  status?: "Paid" | "Pending";
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * Sends the populated invoice data to the Google Sheets Web App URL configured in environment variables.
 */
export async function syncInvoiceToGoogleSheet(data: SyncInvoiceInput): Promise<void> {
  const url = process.env.GOOGLE_SHEET_WEBAPP_URL;
  if (!url) {
    console.warn("GOOGLE_SHEET_WEBAPP_URL is not defined in environment variables. Skipping Google Sheet sync.");
    return;
  }

  try {
    const pdfLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/invoices/${data._id.toString()}`;
    const payload = {
      action: "syncInvoice",
      id: data._id.toString(),
      invoice_no: data.invoice_no,
      company_name: data.company?.name || "N/A",
      company_email: data.company?.email || "N/A",
      company_phone: data.company?.phonenumber || "N/A",
      company_gst: data.company?.gstnumber || "N/A",
      service_name: data.service?.name || "N/A",
      description: data.desc || "",
      invoice_date: data.invoice_date ? new Date(data.invoice_date).toLocaleDateString() : "N/A",
      due_date: data.due_date ? new Date(data.due_date).toLocaleDateString() : "N/A",
      amount: data.amount || 0,
      payment_method: data.payment_method || "N/A",
      gst_percentage: data.gst || 0,
      gst_amount: data.gst_amount || 0,
      advance_amount: data.advance_amount || 0,
      due_amount: data.due_amount || 0,
      status: data.status || "Pending",
      pdf_link: pdfLink,
      pdfLink: pdfLink,
      client_name: data.company?.name || "N/A",
      clientName: data.company?.name || "N/A",
      note: data.desc || "",
      notes: data.desc || "",
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`Failed to sync with Google Sheet. Status: ${response.status}`);
    }

    const responseData = await response.json().catch(() => null);
    console.log("Google Sheets sync completed successfully:", responseData);
  } catch (error) {
    console.error("Error in syncInvoiceToGoogleSheet:", error);
    throw error;
  }
}
