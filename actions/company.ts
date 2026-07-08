"use server";

import { revalidatePath } from "next/cache";
import { upsertCompany } from "@/lib/services/company.service";
import { getSession } from "@/lib/session";
import { isValidEmail } from "@/lib/services/client.service";

export interface CompanyResult {
  success: boolean;
  error?: string;
}

// ── Save / update company details ─────────────────────────────────────────────
export async function saveCompanyAction(
  _prevState: CompanyResult | null,
  formData: FormData,
): Promise<CompanyResult> {
  try {
    const session = await getSession();
    if (!session || !session.adminId) {
      return { success: false, error: "Unauthorized. Please log in again." };
    }

    const name = (formData.get("name") as string || "").trim();
    const email = (formData.get("email") as string || "").trim().toLowerCase();
    const phonenumber = (formData.get("phonenumber") as string || "").trim();
    const website = (formData.get("website") as string || "").trim();
    const hsnnumber = (formData.get("hsnnumber") as string || "").trim();
    const gstnumber = (formData.get("gstnumber") as string || "").trim().toUpperCase();

    const street = (formData.get("street") as string || "").trim();
    const city = (formData.get("city") as string || "").trim();
    const state = (formData.get("state") as string || "").trim();
    const pincode = (formData.get("pincode") as string || "").trim();

    const bankname = (formData.get("bankname") as string || "").trim();
    const accountnumber = (formData.get("accountnumber") as string || "").trim();
    const ifsc = (formData.get("ifsc") as string || "").trim().toUpperCase();
    const branch = (formData.get("branch") as string || "").trim();
    const accountholdername = (formData.get("accountholdername") as string || "").trim();

    if (!name || !email) {
      return { success: false, error: "Company name and email are required." };
    }

    if (!isValidEmail(email)) {
      return { success: false, error: "Invalid email format." };
    }

    if (phonenumber) {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phonenumber)) {
        return { success: false, error: "Phone number must be exactly 10 digits." };
      }
    }

    if (gstnumber) {
      const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (!gstRegex.test(gstnumber)) {
        return { success: false, error: "Invalid GST number format." };
      }
    }

    if (ifsc) {
      // IFSC format: 4 alphabetic characters, followed by a '0', followed by 6 characters (alphanumeric)
      const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
      if (!ifscRegex.test(ifsc)) {
        return { success: false, error: "Invalid IFSC code format (e.g. SBIN0001234)." };
      }
    }

    const data = {
      name,
      email,
      phonenumber,
      website,
      hsnnumber,
      gstnumber,
      address: {
        street,
        city,
        state,
        pincode,
      },
      bankdetails: {
        bankname,
        accountnumber,
        ifsc,
        branch,
        accountholdername,
      },
    };

    await upsertCompany(data);
    revalidatePath("/settings");
    return { success: true };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to save company details";
    return { success: false, error: message };
  }
}
