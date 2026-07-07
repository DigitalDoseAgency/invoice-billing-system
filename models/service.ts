import mongoose, { Schema, model, Document } from "mongoose";

// ── Status enum ──────────────────────────────────────────────────────────────
export type ServiceStatus = "Active" | "Inactive";

// ── TypeScript interface ──────────────────────────────────────────────────────
export interface IService extends Document {
  name: string;
  description?: string;
  status: ServiceStatus;
  createdAt: Date;
  updatedAt: Date;
}

// ── Schema ───────────────────────────────────────────────────────────────────
const serviceSchema = new Schema<IService>(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    // Adds createdAt and updatedAt fields automatically
    timestamps: true,
  },
);

// ── Safe model export (avoids re-compilation in Next.js hot-reload) ───────────
export const Service =
  (mongoose.models.Service as mongoose.Model<IService>) ||
  model<IService>("Service", serviceSchema);
