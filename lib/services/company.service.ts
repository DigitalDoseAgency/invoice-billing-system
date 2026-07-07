import { connectDB } from "@/db/mongodb";
import { Company } from "@/models/company";

// ─── Input types ──────────────────────────────────────────────────────────────

export interface CompanyInput {
  name: string;
  email: string;
  phonenumber?: string;
  website?: string;
  hsnnumber?: string;
  gstnumber?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
  };
  bankdetails?: {
    bankname?: string;
    accountnumber?: string;
    ifsc?: string;
    branch?: string;
    accountholdername?: string;
  };
}

// ─── Service methods ──────────────────────────────────────────────────────────

/**
 * Fetch the single company document.
 * Returns null if not yet configured.
 */
export async function getCompany() {
  await connectDB();
  return Company.findOne({}).lean();
}

/**
 * Create-or-update the company details (upsert on first document).
 * Uses findOneAndUpdate with upsert:true so there is always at most one doc.
 */
export async function upsertCompany(data: CompanyInput) {
  await connectDB();
  return Company.findOneAndUpdate(
    {},          // match the first (and only) document
    { $set: data },
    { new: true, upsert: true, runValidators: true },
  ).lean();
}
