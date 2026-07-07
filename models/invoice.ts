import mongoose, { Schema, model, Document } from "mongoose";

export interface IInvoice extends Document {
  invoice_no: string;
  company: mongoose.Types.ObjectId; // References Client model
  service: mongoose.Types.ObjectId; // References Service model
  desc?: string;
  invoice_date: Date;
  due_date: Date;
  amount: number;
  payment_method: "cash" | "online";
  gst: number; // percentage e.g. 18
  gst_amount: number;
  advance_amount: number;
  due_amount: number;
  status: "Paid" | "Pending";
  createdAt: Date;
  updatedAt: Date;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    invoice_no: {
      type: String,
      required: [true, "Invoice number is required"],
      unique: true,
      trim: true,
    },
    company: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Company reference is required"],
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: [true, "Service reference is required"],
    },
    desc: {
      type: String,
      trim: true,
      default: "",
    },
    invoice_date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    due_date: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    payment_method: {
      type: String,
      enum: ["cash", "online"],
      required: true,
    },
    gst: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    gst_amount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    advance_amount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    due_amount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Paid", "Pending"],
      default: "Pending",
      required: true,
    },
  },
  { timestamps: true }
);

export const Invoice =
  (mongoose.models.Invoice as mongoose.Model<IInvoice>) ||
  model<IInvoice>("Invoice", invoiceSchema);
