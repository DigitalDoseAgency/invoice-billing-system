import { getAllServices } from "@/lib/services/service.service";
import { ServicesView } from "@/components/service/ServicesView";
import type { ServiceRow } from "@/components/service/ServicesView";

export const metadata = {
  title: "Services | Invoice Generator",
  description: "View, add, edit, and manage your billable services.",
};

export default async function ServicesPage() {
  // Fetch directly from MongoDB — no fetch() overhead, runs on server
  const rawServices = await getAllServices();

  // ── Map DB schema → UI ServiceRow ─────────────────────────────────────────
  const services: ServiceRow[] = rawServices.map((s) => ({
    id: (s._id as { toString(): string }).toString(),
    name: s.name,
    description: s.description ?? "",
    status: s.status,
    createdAt: (s.createdAt as Date).toISOString(),
    updatedAt: (s.updatedAt as Date).toISOString(),
  }));

  return <ServicesView initialServices={services} />;
}
