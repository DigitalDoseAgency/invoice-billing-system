"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  FileText,
  DollarSign,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Printer,
} from "lucide-react";
import { InvoiceDialog } from "@/components/invoice/InvoiceForm";
import { updateInvoiceStatusAction } from "@/actions/invoice";

export interface InvoiceRow {
  id: string;
  invoiceNo: string;
  clientName: string;
  clientEmail: string;
  serviceName: string;
  amount: number;
  gstAmount: number;
  advanceAmount: number;
  dueAmount: number;
  status: "Paid" | "Pending" | "Overdue";
  dueDate: string;
  date: string;
}

interface InvoicesViewProps {
  initialInvoices: InvoiceRow[];
}

export function InvoicesView({ initialInvoices }: InvoicesViewProps) {
  const invoices = initialInvoices;
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Paid" | "Pending" | "Overdue"
  >("All");
  const [monthFilter, setMonthFilter] = useState<string>("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleMarkAsPaid(id: string) {
    setUpdatingId(id);
    const res = await updateInvoiceStatusAction(id, "Paid");
    setUpdatingId(null);
    if (!res.success) {
      alert(res.error || "Failed to update invoice status");
    }
  }

  // Calculations based on the raw amounts
  const totalInvoiced = invoices.reduce(
    (sum, inv) => sum + (inv.amount + inv.gstAmount),
    0,
  );
  const totalPaid = invoices.reduce(
    (sum, inv) =>
      sum + inv.advanceAmount + (inv.status === "Paid" ? inv.dueAmount : 0),
    0,
  );
  const totalOutstanding = invoices.reduce(
    (sum, inv) => sum + (inv.status !== "Paid" ? inv.dueAmount : 0),
    0,
  );
  const totalOverdue = invoices
    .filter((inv) => inv.status === "Overdue")
    .reduce((sum, inv) => sum + inv.dueAmount, 0);

  // Filtering
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.serviceName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "All" || inv.status === statusFilter;

    const monthsMap = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const matchesMonth =
      monthFilter === "All" ||
      inv.date.includes(monthsMap[parseInt(monthFilter)]);

    return matchesSearch && matchesStatus && matchesMonth;
  });

  return (
    <div className="space-y-6">
      {/* ── Welcome & Top Actions ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Invoices
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            View, filter, and track billing details and payments status.
          </p>
        </div>
        <Button
          id="open-invoice-dialog-dashboard"
          className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 font-semibold h-10 shadow-sm shadow-primary/20 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer self-start sm:self-auto"
          onClick={() => setDialogOpen(true)}
        >
          <Plus className="size-4" />
          Create Invoice
        </Button>
      </div>

      {/* ── Stats Grid ── */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Card 1: Total Invoiced */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Total Invoiced (with GST)
            </CardTitle>
            <DollarSign className="size-4 text-zinc-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              ₹
              {totalInvoiced.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </div>
            <p className=" text-zinc-400 mt-1">For all client profiles</p>
          </CardContent>
        </Card>

        {/* Card 2: Received */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Received / Settled
            </CardTitle>
            <CheckCircle2 className="size-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-black text-zinc-900 dark:text-zinc-50">
              ₹{totalPaid.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </div>
            <p className=" text-emerald-600 font-medium mt-1 flex items-center gap-0.5">
              <ArrowUpRight className="size-3" />
              {invoices.filter((i) => i.status === "Paid").length} settled bills
            </p>
          </CardContent>
        </Card>

        {/* Card 3: Outstanding */}
        <Card className="border-zinc-200/80 dark:border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Outstanding Balance
            </CardTitle>
            <Clock className="size-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-black ${totalOutstanding > 0 ? "text-red-500" : "text-zinc-900 dark:text-zinc-50"}`}
            >
              ₹
              {totalOutstanding.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </div>
            <p className=" text-red-500 font-medium mt-1">
              ₹
              {totalOverdue.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}{" "}
              is overdue
            </p>
          </CardContent>
        </Card>
      </div>

      {/* ── Table & Search Controls ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {/* Left side: Status Category Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-zinc-100/80 dark:bg-zinc-800/80 rounded-lg self-start">
              {(["All", "Paid", "Pending", "Overdue"] as const).map(
                (filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`h-7 px-3 text-sm font-semibold rounded-md transition-all select-none ${
                      statusFilter === filter
                        ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-sm"
                        : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-200"
                    }`}
                  >
                    {filter}
                  </button>
                ),
              )}
            </div>

            {/* Right side: Month Filter & Search Box */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
              <select
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="h-9 w-full sm:w-40 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 px-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors cursor-pointer"
              >
                <option value="All">All Months</option>
                <option value="0">January</option>
                <option value="1">February</option>
                <option value="2">March</option>
                <option value="3">April</option>
                <option value="4">May</option>
                <option value="5">June</option>
                <option value="6">July</option>
                <option value="7">August</option>
                <option value="8">September</option>
                <option value="9">October</option>
                <option value="10">November</option>
                <option value="11">December</option>
              </select>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-2.5 top-2.5 size-4 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="Search invoice no, client, service..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 h-9 w-full bg-zinc-50/50 dark:bg-zinc-900/50 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/40">
                <TableRow>
                  <TableHead className="pl-6 py-3 font-semibold text-zinc-500 text-sm w-[120px]">
                    Invoice
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    Client Name
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    Service
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                    Issue Date
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm text-right">
                    Amount (₹)
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm text-right">
                    Due Balance (₹)
                  </TableHead>
                  <TableHead className="py-3 font-semibold text-zinc-500 text-sm text-center w-[120px]">
                    Status
                  </TableHead>
                  <TableHead className="pr-6 py-3 font-semibold text-zinc-500 text-sm text-right w-[110px]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-12 text-zinc-400 dark:text-zinc-500"
                    >
                      No invoices found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredInvoices.map((invoice) => (
                    <TableRow
                      key={invoice.id}
                      className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/20 transition-colors"
                    >
                      {/* ID */}
                      <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 pl-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <FileText className="size-3.5 text-zinc-400" />
                          <span>{invoice.invoiceNo}</span>
                        </div>
                      </TableCell>

                      {/* Client */}
                      <TableCell className="py-3.5">
                        <div>
                          <span className="block font-semibold text-zinc-900 dark:text-zinc-100">
                            {invoice.clientName}
                          </span>
                          <span className="block  text-zinc-400 dark:text-zinc-500">
                            {invoice.clientEmail}
                          </span>
                        </div>
                      </TableCell>

                      {/* Service */}
                      <TableCell className="py-3.5 font-medium text-sm text-zinc-700 dark:text-zinc-300">
                        {invoice.serviceName}
                      </TableCell>

                      {/* Date */}
                      <TableCell className="text-zinc-500 dark:text-zinc-400 py-3.5 text-sm">
                        {invoice.date}
                      </TableCell>

                      {/* Total Amount (Amount + GST) */}
                      <TableCell className="text-right font-semibold text-zinc-900 dark:text-zinc-100 py-3.5">
                        ₹
                        {(invoice.amount + invoice.gstAmount).toLocaleString(
                          "en-IN",
                          { minimumFractionDigits: 2 },
                        )}
                      </TableCell>

                      {/* Due Amount */}
                      <TableCell className="text-right font-semibold text-red-500 py-3.5">
                        {invoice.dueAmount > 0 ? (
                          `₹${invoice.dueAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`
                        ) : (
                          <span className="text-emerald-600 font-medium text-sm">
                            Fully Paid
                          </span>
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="text-center py-3.5">
                        <Badge
                          variant={
                            invoice.status === "Paid"
                              ? "default"
                              : invoice.status === "Pending"
                                ? "secondary"
                                : "destructive"
                          }
                          className={
                            invoice.status === "Paid"
                              ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : invoice.status === "Pending"
                                ? "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-300"
                                : ""
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right pr-6 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/invoices/${invoice.id}`}
                            target="_blank"
                            title="View / Print Invoice"
                          >
                            <Button
                              size="icon"
                              variant="ghost"
                              className="size-7 text-zinc-400 hover:text-primary transition-colors cursor-pointer"
                            >
                              <Printer className="size-3.5" />
                            </Button>
                          </Link>

                          {invoice.status !== "Paid" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleMarkAsPaid(invoice.id)}
                              disabled={updatingId === invoice.id}
                              className="h-7 px-2 text-sm text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30 font-semibold"
                            >
                              {updatingId === invoice.id
                                ? "Saving..."
                                : "Mark Paid"}
                            </Button>
                          ) : (
                            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold px-2">
                              Paid
                            </span>
                          )}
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

      {/* ── Invoice Dialog ── */}
      <InvoiceDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
