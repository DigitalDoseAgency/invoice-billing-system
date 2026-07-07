import mongoose from "mongoose";
import { connectDB } from "@/db/mongodb";
import { Invoice } from "@/models/invoice";
import "@/models/client";
import "@/models/service";
import {
  syncInvoiceToGoogleSheet,
  type SyncInvoiceInput,
} from "./googleSheets";
import { Counter } from "@/models/counter";

export interface CreateInvoiceInput {
  company: string; // client id
  service: string; // service id
  desc?: string;
  invoice_date?: Date;
  due_date: Date;
  amount: number;
  payment_method: "cash" | "online";
  gst: number;
  gst_amount: number;
  advance_amount: number;
  due_amount: number;
  status: "Paid" | "Pending";
}

/** Atomic check and increment for invoice sequence numbers */
async function getNextInvoiceNo(): Promise<string> {
  const counter = await Counter.findOne({ id: "invoice_no" });

  if (!counter) {
    // If not exists, find lexicographically largest invoice_no
    const lastInvoice = await Invoice.findOne({}, { invoice_no: 1 })
      .sort({ invoice_no: -1 })
      .lean();

    let lastSeq = 0;
    if (lastInvoice && lastInvoice.invoice_no) {
      const match = lastInvoice.invoice_no.match(/INV-(\d+)/);
      if (match) {
        lastSeq = parseInt(match[1], 10);
      }
    }

    // Set initial seq to max found invoice number sequence
    await Counter.findOneAndUpdate(
      { id: "invoice_no" },
      { $setOnInsert: { seq: lastSeq } },
      { new: true, upsert: true },
    );
  }

  const updatedCounter = await Counter.findOneAndUpdate(
    { id: "invoice_no" },
    { $inc: { seq: 1 } },
    { new: true },
  );

  return `INV-${String(updatedCounter!.seq).padStart(3, "0")}`;
}

/** Create a new invoice with an auto-incremented invoice_no */
export async function createInvoice(data: CreateInvoiceInput) {
  await connectDB();

  const invoice_no = await getNextInvoiceNo();

  const invoice = new Invoice({
    ...data,
    invoice_no,
  });

  const saved = await invoice.save();

  // Trigger Google Sheet sync asynchronously without blocking the main response flow
  (async () => {
    try {
      const populated = await Invoice.findById(saved._id)
        .populate("company")
        .populate("service")
        .lean();
      if (populated) {
        await syncInvoiceToGoogleSheet(
          populated as unknown as SyncInvoiceInput,
        );
      }
    } catch (err) {
      console.error("Google Sheets sync error:", err);
    }
  })();

  return saved;
}

/** Fetch all invoices, populated with Client (company) and Service data */
export async function getAllInvoices() {
  await connectDB();
  return Invoice.find({})
    .populate("company", "name email")
    .populate("service", "name")
    .sort({ createdAt: -1 })
    .lean();
}

/** Update status of an invoice. If set to Paid, recalculates advance and due amounts. */
export async function updateInvoiceStatus(
  id: string,
  status: "Paid" | "Pending",
) {
  await connectDB();
  const updateData: Record<string, unknown> = { status };

  if (status === "Paid") {
    const invoice = await Invoice.findById(id);
    if (invoice) {
      const gstAmount = invoice.amount * (invoice.gst / 100);
      const totalAmount = invoice.amount + gstAmount;
      updateData.advance_amount = totalAmount;
      updateData.due_amount = 0;
    }
  }

  return Invoice.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true },
  ).lean();
}

/** Fetch a single invoice by ID, populated with Client (company) and Service details */
export async function getInvoiceById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }
  await connectDB();
  return Invoice.findById(id).populate("company").populate("service").lean();
}
