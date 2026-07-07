import { getAllClients } from "@/lib/services/client.service";
import { ClientsView } from "@/components/client/ClientsView";
import type { ClientRow } from "@/components/client/ClientsView";

export const metadata = {
  title: "Clients | Invoice Generator",
  description:
    "View, add, edit, and manage your billing clients list.",
};

export default async function ClientsPage() {
  // Fetch directly from MongoDB — no fetch() overhead, runs on the server
  const rawClients = await getAllClients();

  // ── Map DB schema → UI ClientRow ──────────────────────────────────────────
  // DB fields:   name | email | phonenumber | pannumber | gstnumber | address{ street, city, state, pincode }
  // UI fields:   companyName | email | phoneNumber | panNumber | gstNumber | street | city | state | zipcode | address (composed)
  const clients: ClientRow[] = rawClients.map((c) => {
    const street = c.address?.street ?? "";
    const city = c.address?.city ?? "";
    const state = c.address?.state ?? "";
    const pincode = c.address?.pincode ?? "";

    return {
      id: (c._id as { toString(): string }).toString(),
      companyName: c.name,
      email: c.email,
      phoneNumber: c.phonenumber,
      panNumber: c.pannumber ?? "",
      gstNumber: c.gstnumber ?? "",
      street,
      city,
      state,
      zipcode: pincode,
      // Composed display-only string used in the table
      address: [street, city, state].filter(Boolean).join(", "),
    };
  });

  return <ClientsView initialClients={clients} />;
}
