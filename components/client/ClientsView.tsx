"use client";

import React, { useState, useTransition } from "react";
import { ClientDialog } from "@/components/client/ClientForm";
import { EditClientDialog } from "@/components/client/EditClientDialog";
import { deleteClientAction } from "@/actions/client";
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
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  Building2,
  Mail,
  Phone,
  FileText,
  MapPin,
  FileSpreadsheet,
  AlertTriangle,
  UserCheck,
  Hash,
  CreditCard,
  Loader2,
} from "lucide-react";

// ── Shared client shape (bridge between DB schema and UI) ─────────────────────
export interface ClientRow {
  id: string;
  companyName: string; // ← DB: name
  email: string;
  panNumber: string; // ← DB: pannumber
  gstNumber: string; // ← DB: gstnumber
  phoneNumber: string; // ← DB: phonenumber
  // address sub-fields kept separate so edit form can populate individual inputs
  street: string; // ← DB: address.street
  city: string; // ← DB: address.city
  state: string; // ← DB: address.state
  zipcode: string; // ← DB: address.pincode
  // composed display string built in the server component
  address: string;
}

interface ClientsViewProps {
  initialClients: ClientRow[];
}

export function ClientsView({ initialClients }: ClientsViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientRow | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editClient, setEditClient] = useState<ClientRow | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, startDeleteTransition] = useTransition();

  // ── Helpers ─────────────────────────────────────────────────────────────────
  const openEditDialog = (client: ClientRow) => {
    setEditClient(client);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (client: ClientRow) => {
    setDeleteTargetId(client.id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!deleteTargetId) return;
    startDeleteTransition(async () => {
      await deleteClientAction(deleteTargetId);
      // revalidatePath in the action re-renders the RSC tree → page refreshes
      setIsDeleteDialogOpen(false);
      if (selectedClient?.id === deleteTargetId) setSelectedClient(null);
      setDeleteTargetId(null);
    });
  };

  // ── Filtered view ────────────────────────────────────────────────────────────
  const filteredClients = initialClients.filter((client) => {
    const q = searchQuery.toLowerCase();
    return (
      client.companyName.toLowerCase().includes(q) ||
      client.email.toLowerCase().includes(q) ||
      client.phoneNumber.includes(q) ||
      client.gstNumber.toLowerCase().includes(q) ||
      client.panNumber.toLowerCase().includes(q)
    );
  });

  // ── Stats ────────────────────────────────────────────────────────────────────
  const gstCount = initialClients.filter(
    (c) => c.gstNumber.trim().length > 0,
  ).length;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Clients
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            View, add, edit, and manage your billing clients list.
          </p>
        </div>
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 self-start sm:self-auto"
        >
          <Plus className="size-4" />
          Add Client
        </Button>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Total Clients */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Total Clients
            </CardTitle>
            <UserCheck className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              {initialClients.length}
            </div>
            <p className=" text-zinc-400 mt-1">Active billing profiles</p>
          </CardContent>
        </Card>

        {/* GST Registered */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              GST Registered
            </CardTitle>
            <Hash className="size-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              {gstCount}
            </div>
            <p className=" text-emerald-600 font-medium mt-1">
              Ready for GST Invoicing
            </p>
          </CardContent>
        </Card>

        {/* Pan Registered */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              PAN Registered
            </CardTitle>
            <CreditCard className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              {
                initialClients.filter((c) => c.panNumber.trim().length > 0)
                  .length
              }
            </div>
            <p className=" text-zinc-400 mt-1">Clients with PAN on file</p>
          </CardContent>
        </Card>
      </div>

      {/* ── Table ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                All Clients
              </CardTitle>
              <CardDescription className="text-sm">
                List of clients with PAN, GSTIN, and contact points.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" />
              <Input
                type="text"
                placeholder="Search name, email, PAN, GST…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 h-9 w-full bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/40">
                <TableRow>
                  <TableHead className="pl-6 py-3 font-semibold text-zinc-500 text-sm">
                    Company Name
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    Contact Details
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    PAN / GSTIN
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    Location / Zip
                  </TableHead>
                  <TableHead className="pr-6 py-3 font-semibold text-zinc-500 text-sm text-right w-[150px]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-zinc-400 dark:text-zinc-500"
                    >
                      {initialClients.length === 0
                        ? 'No clients yet. Click "Add Client" to create one.'
                        : "No clients match your search."}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredClients.map((client) => (
                    <TableRow
                      key={client.id}
                      className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/20 transition-colors"
                    >
                      {/* Name */}
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 pl-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-red-50 text-primary dark:bg-red-950/30 font-bold text-sm border border-red-100 dark:border-red-900/50">
                            {client.companyName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="block font-semibold text-zinc-900 dark:text-zinc-100">
                              {client.companyName}
                            </span>
                            <span className="block  text-zinc-400 dark:text-zinc-500 font-mono">
                              ID: {client.id.slice(-8)}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Contact */}
                      <TableCell className="py-3.5">
                        <div className="flex flex-col gap-0.5 text-sm text-zinc-600 dark:text-zinc-300">
                          <div className="flex items-center gap-1.5">
                            <Mail className="size-3 text-zinc-400" />
                            <span>{client.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="size-3 text-zinc-400" />
                            <span>{client.phoneNumber}</span>
                          </div>
                        </div>
                      </TableCell>

                      {/* Tax Numbers */}
                      <TableCell className="py-3.5">
                        <div className="flex flex-col gap-1 text-sm">
                          <div className="flex items-center gap-1.5">
                            <Badge
                              variant="outline"
                              className=" font-mono py-0.5 px-1 bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800"
                            >
                              PAN: {client.panNumber || "N/A"}
                            </Badge>
                          </div>
                          {client.gstNumber ? (
                            <div className="flex items-center gap-1.5">
                              <Badge className=" font-mono py-0.5 px-1 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-500/20">
                                GST: {client.gstNumber}
                              </Badge>
                            </div>
                          ) : (
                            <span className=" text-zinc-400 italic">
                              No GST registered
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Location */}
                      <TableCell className="py-3.5 text-sm text-zinc-600 dark:text-zinc-300">
                        <div
                          className="max-w-[200px] truncate"
                          title={client.address}
                        >
                          {client.address}
                        </div>
                        <div className=" text-zinc-400 dark:text-zinc-500 font-mono mt-0.5">
                          Pincode: {client.zipcode}
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="pr-6 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setSelectedClient(client)}
                            title="View Details"
                            className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEditDialog(client)}
                            title="Edit"
                            className="text-zinc-500 hover:text-primary dark:text-zinc-400 dark:hover:text-primary hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <Edit className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openDeleteDialog(client)}
                            title="Delete"
                            className="text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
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
          </div>
        </CardContent>
      </Card>

      {/* ── Add Client Dialog ── */}
      <ClientDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} />

      {/* ── Edit Client Dialog ── */}
      <EditClientDialog
        client={editClient}
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) setEditClient(null);
        }}
      />

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-sm bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-lg">
          <DialogHeader className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 mb-2">
              <AlertTriangle className="size-6" />
            </div>
            <DialogTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              Delete Client Profile?
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              This will permanently remove the client from the database. This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="-mx-6 -mb-6 flex flex-row border-t mt-4 p-4 gap-2 bg-zinc-50/50 dark:bg-zinc-950/20">
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
              className="flex-1 h-9"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white h-9 gap-1.5"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Deleting…
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Client Detail Sheet ── */}
      <Sheet
        open={selectedClient !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedClient(null);
        }}
      >
        <SheetContent className="w-full sm:max-w-md bg-white dark:bg-zinc-950 border-l border-zinc-200 dark:border-zinc-800 overflow-y-auto p-6 md:p-8">
          {selectedClient && (
            <div className="space-y-6 ">
              {/* Sheet Header */}
              <SheetHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-primary dark:bg-red-950/30 font-black text-xl border border-red-100 dark:border-red-900/50 shadow-sm">
                    {selectedClient.companyName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <SheetTitle className="text-lg font-black leading-tight text-zinc-900 dark:text-zinc-50">
                      {selectedClient.companyName}
                    </SheetTitle>
                    <SheetDescription className="text-sm font-mono text-zinc-400 dark:text-zinc-500 mt-1">
                      Client ID: …{selectedClient.id.slice(-12)}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <Separator className="bg-zinc-100 dark:bg-zinc-800/80" />

              {/* Contact Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <Building2 className="size-4" />
                  Contact Information
                </h3>
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      Billing Email
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 select-all">
                      {selectedClient.email}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      Phone Number
                    </span>
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 select-all">
                      {selectedClient.phoneNumber}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tax Details */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FileSpreadsheet className="size-4" />
                  Tax Registration (India)
                </h3>
                <div className="grid gap-3 text-sm">
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      PAN Number
                    </span>
                    <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100 uppercase select-all">
                      {selectedClient.panNumber || "Not Registered"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60">
                    <span className="text-zinc-500 dark:text-zinc-400 font-medium">
                      GSTIN
                    </span>
                    {selectedClient.gstNumber ? (
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase select-all">
                        {selectedClient.gstNumber}
                      </span>
                    ) : (
                      <span className="text-zinc-400 italic">
                        Not Registered
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <MapPin className="size-4" />
                  Billing Address
                </h3>
                <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60 text-sm text-zinc-800 dark:text-zinc-200 space-y-2">
                  <p className="leading-relaxed font-medium">
                    {selectedClient.street}
                  </p>
                  <p className="leading-relaxed text-zinc-500">
                    {selectedClient.city}, {selectedClient.state}
                  </p>
                  <div className="flex items-center gap-1 text-sm text-zinc-400 dark:text-zinc-500 font-mono pt-2.5 border-t border-zinc-100 dark:border-zinc-900">
                    <span>Pincode:</span>
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      {selectedClient.zipcode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Invoice History placeholder */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                  <FileText className="size-4" />
                  Invoice History
                </h3>
                <div className="p-4.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900/60 text-center text-sm text-zinc-400 italic">
                  Invoice history will appear here once invoices are created.
                </div>
              </div>

              {/* Footer Actions */}
              <div className="grid grid-cols-2 gap-3 pt-6 border-t border-zinc-100 dark:border-zinc-900 mt-8">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedClient(null);
                    openEditDialog(selectedClient);
                  }}
                  className="w-full gap-1.5 h-10 text-sm font-semibold"
                >
                  <Edit className="size-4" />
                  Edit Profile
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setSelectedClient(null);
                    openDeleteDialog(selectedClient);
                  }}
                  className="w-full gap-1.5 h-10 text-sm font-semibold"
                >
                  <Trash2 className="size-4" />
                  Delete Profile
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
