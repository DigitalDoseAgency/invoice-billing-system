"use client";

import { useState } from "react";
import { deleteServiceAction } from "@/actions/service";
import { AddServiceDialog } from "@/components/service/ServiceForm";
import { EditServiceDialog } from "@/components/service/EditServiceDialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Briefcase,
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  Tag,
} from "lucide-react";

// ── Row type (matches DB lean output) ────────────────────────────────────────
export interface ServiceRow {
  id: string;
  name: string;
  description: string;
  status: "Active" | "Inactive";
  createdAt: string; // ISO string after JSON serialisation
  updatedAt: string;
}

// ── Sub-components ────────────────────────────────────────────────────────────

/** Delete confirmation dialog */
function DeleteServiceDialog({
  service,
  open,
  onOpenChange,
}: {
  service: ServiceRow | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!service) return;
    setIsPending(true);
    setError(null);
    const result = await deleteServiceAction(service.id);
    setIsPending(false);
    if (result.success) {
      onOpenChange(false);
    } else {
      setError(result.error ?? "Failed to delete service");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Delete Service
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              {service?.name}
            </span>
            ? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9"
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            id="confirm-delete-service-btn"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
            className="h-9"
          >
            {isPending ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main view ─────────────────────────────────────────────────────────────────
export function ServicesView({
  initialServices,
}: {
  initialServices: ServiceRow[];
}) {
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editService, setEditService] = useState<ServiceRow | null>(null);
  const [deleteService, setDeleteService] = useState<ServiceRow | null>(null);

  const filtered = initialServices.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()),
  );

  const activeCount = initialServices.filter(
    (s) => s.status === "Active",
  ).length;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Services
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Manage your billable services and rates.
          </p>
        </div>
        <Button
          id="open-add-service-btn"
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="size-4" />
          Add Service
        </Button>
      </div>

      {/* ── Stats ── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Total Services
            </CardTitle>
            <Briefcase className="size-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              {initialServices.length}
            </div>
            <p className=" text-zinc-400 mt-1">in catalogue</p>
          </CardContent>
        </Card>

        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Active
            </CardTitle>
            <CheckCircle2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              {activeCount}
            </div>
            <p className=" text-zinc-400 mt-1">currently offered</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Table ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              Service Catalogue
            </CardTitle>
            <CardDescription className="text-sm">
              {filtered.length} service{filtered.length !== 1 ? "s" : ""} found
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-zinc-400" />
            <Input
              id="services-search"
              placeholder="Search services…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/40">
              <TableRow>
                <TableHead className="pl-6 py-3 font-semibold text-zinc-500 text-sm w-[80px]">
                  #
                </TableHead>
                <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                  Name
                </TableHead>
                <TableHead className="py-3 font-semibold text-zinc-500 text-sm hidden md:table-cell">
                  Description
                </TableHead>
                <TableHead className="py-3 font-semibold text-zinc-500 text-sm text-center w-[110px]">
                  Status
                </TableHead>
                <TableHead className="py-3 font-semibold text-zinc-500 text-sm hidden lg:table-cell">
                  Updated
                </TableHead>
                <TableHead className="pr-6 py-3 font-semibold text-zinc-500 text-sm text-right w-[100px]">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-16 text-zinc-400 text-sm"
                  >
                    {initialServices.length === 0
                      ? "No services yet. Click \u201cAdd Service\u201d to get started."
                      : "No services match your search."}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((svc, idx) => (
                  <TableRow
                    key={svc.id}
                    className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/20 transition-colors"
                  >
                    <TableCell className="pl-6 py-3.5 font-semibold text-zinc-400 text-sm">
                      <div className="flex items-center gap-2">
                        <Tag className="size-3.5 text-zinc-300 dark:text-zinc-600" />
                        {String(idx + 1).padStart(2, "0")}
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
                        {svc.name}
                      </p>
                    </TableCell>
                    <TableCell className="py-3.5 hidden md:table-cell max-w-xs">
                      <p className="text-sm text-zinc-400 dark:text-zinc-500 line-clamp-1">
                        {svc.description || <span className="italic">—</span>}
                      </p>
                    </TableCell>
                    <TableCell className="py-3.5 text-center">
                      <Badge
                        variant="outline"
                        className={
                          svc.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300"
                            : "bg-zinc-100 text-zinc-500 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                        }
                      >
                        {svc.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 hidden lg:table-cell text-sm text-zinc-400">
                      {new Date(svc.updatedAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="py-3.5 pr-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          id={`edit-service-${svc.id}`}
                          variant="ghost"
                          size="icon"
                          className="size-7 text-zinc-400 hover:text-primary"
                          onClick={() => setEditService(svc)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          id={`delete-service-${svc.id}`}
                          variant="ghost"
                          size="icon"
                          className="size-7 text-zinc-400 hover:text-red-500"
                          onClick={() => setDeleteService(svc)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── Dialogs ── */}
      <AddServiceDialog open={addOpen} onOpenChange={setAddOpen} />

      <EditServiceDialog
        service={editService}
        open={!!editService}
        onOpenChange={(v) => {
          if (!v) setEditService(null);
        }}
      />

      <DeleteServiceDialog
        service={deleteService}
        open={!!deleteService}
        onOpenChange={(v) => {
          if (!v) setDeleteService(null);
        }}
      />
    </div>
  );
}
