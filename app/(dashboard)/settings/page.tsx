import { getCompany } from "@/lib/services/company.service";
import { getAdminById } from "@/lib/services/admin.service";
import { getSession } from "@/lib/session";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import type { CompanyData } from "@/components/settings/CompanyForm";
import type { AdminData } from "@/components/settings/AdminForm";

export const metadata = {
  title: "Settings | Invoice Generator",
  description: "Manage your company details and application preferences.",
};

export default async function SettingsPage() {
  const [rawCompany, session] = await Promise.all([
    getCompany(),
    getSession(),
  ]);

  // Fetch full details of the admin from the database to be safe
  let rawAdmin = null;
  if (session?.adminId) {
    rawAdmin = await getAdminById(session.adminId);
  }

  const initialCompanyData: CompanyData | null = rawCompany
    ? {
        name:          rawCompany.name,
        email:         rawCompany.email,
        phonenumber:   rawCompany.phonenumber    ?? "",
        website:       rawCompany.website        ?? "",
        hsnnumber:     rawCompany.hsnnumber      ?? "",
        gstnumber:     rawCompany.gstnumber      ?? "",
        street:        rawCompany.address?.street  ?? "",
        city:          rawCompany.address?.city    ?? "",
        state:         rawCompany.address?.state   ?? "",
        pincode:       rawCompany.address?.pincode ?? "",
        bankname:      rawCompany.bankdetails?.bankname      ?? "",
        accountnumber: rawCompany.bankdetails?.accountnumber ?? "",
        ifsc:          rawCompany.bankdetails?.ifsc          ?? "",
        branch:        rawCompany.bankdetails?.branch        ?? "",
        accountholdername: rawCompany.bankdetails?.accountholdername ?? "",
      }
    : null;

  const initialAdminData: AdminData | null = rawAdmin
    ? {
        id:          (rawAdmin._id as { toString(): string }).toString(),
        adminname:   rawAdmin.adminname,
        email:       rawAdmin.email,
        phonenumber: rawAdmin.phonenumber ?? "",
      }
    : session
    ? {
        id:          session.adminId,
        adminname:   session.adminname,
        email:       session.email,
        phonenumber: session.phonenumber ?? "",
      }
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Manage your company details and application preferences.
        </p>
      </div>

      <SettingsTabs companyData={initialCompanyData} adminData={initialAdminData} />
    </div>
  );
}
