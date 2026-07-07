"use client";

import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  Clock,
  Plus,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { InvoiceDialog } from "@/components/invoice/InvoiceForm";
import Link from "next/link";

export interface DashboardInvoice {
  id: string;
  invoiceNo: string;
  clientName: string;
  amount: number;
  gstAmount: number;
  status: "Paid" | "Pending" | "Overdue";
  date: string;
}

export interface DashboardStats {
  totalCount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
}

interface DashboardOverviewProps {
  recentInvoices: DashboardInvoice[];
  stats: DashboardStats;
}

export default function DashboardOverview({
  recentInvoices,
  stats,
}: DashboardOverviewProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  // Status percentages for visualization
  const total = stats.totalCount || 1;
  const paidPct = Math.round((stats.paidCount / total) * 100);
  const pendingPct = Math.round((stats.pendingCount / total) * 100);
  const overduePct = Math.round((stats.overdueCount / total) * 100);

  return (
    <div className="space-y-6">
      {/* ── Welcome & Top Actions ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 font-sans">
            Overview
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Monitor invoices, payments, status breakdown, and client activities.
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

      {/* ── Main Layout Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* ── Left Column: Stats Cards & Recent Invoices Table (col-span-2) ── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Counts Grid (4 columns) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Total Invoices */}
            <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:shadow-md hover:border-violet-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-violet-500/10 to-transparent rounded-bl-full pointer-events-none transition-all group-hover:scale-110" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  Total
                </span>
                <div className="p-2 bg-violet-500/10 text-violet-600 rounded-lg dark:text-violet-400">
                  <FileText className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-zinc-900 dark:text-zinc-50 font-sans">
                  {stats.totalCount}
                </div>
                <p className=" text-zinc-400 mt-1 font-medium">
                  Invoices generated
                </p>
              </CardContent>
            </Card>

            {/* Paid Invoices */}
            <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:shadow-md hover:border-emerald-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transition-all group-hover:scale-110" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  Paid
                </span>
                <div className="p-2 bg-emerald-500/10 text-emerald-600 rounded-lg dark:text-emerald-400">
                  <CheckCircle2 className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400 font-sans">
                  {stats.paidCount}
                </div>
                <p className=" text-zinc-400 mt-1 font-medium">
                  Successfully settled
                </p>
              </CardContent>
            </Card>

            {/* Pending Invoices */}
            <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:shadow-md hover:border-amber-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-bl-full pointer-events-none transition-all group-hover:scale-110" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  Pending
                </span>
                <div className="p-2 bg-amber-500/10 text-amber-600 rounded-lg dark:text-amber-400">
                  <Clock className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-amber-600 dark:text-amber-400 font-sans">
                  {stats.pendingCount}
                </div>
                <p className=" text-zinc-400 mt-1 font-medium">
                  Awaiting payment
                </p>
              </CardContent>
            </Card>

            {/* Overdue / Due Invoices */}
            <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm relative overflow-hidden group hover:shadow-md hover:border-red-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-red-500/10 to-transparent rounded-bl-full pointer-events-none transition-all group-hover:scale-110" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <span className="text-sm font-bold text-zinc-400 uppercase tracking-wider">
                  Overdue
                </span>
                <div className="p-2 bg-red-500/10 text-red-600 rounded-lg dark:text-red-400">
                  <AlertTriangle className="size-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black text-red-600 dark:text-red-400 font-sans">
                  {stats.overdueCount}
                </div>
                <p className=" text-zinc-400 mt-1 font-medium">
                  Action required
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Invoices Section */}
          <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-zinc-50/30 dark:bg-zinc-900/10 border-b border-zinc-200/50 dark:border-zinc-800/50 pb-4">
              <div>
                <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  Recent Invoices
                </CardTitle>
                <CardDescription className="text-sm">
                  A list of the latest invoices created.
                </CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-sm h-8 border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 cursor-pointer"
                asChild
              >
                <Link href="/invoices">View All</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-zinc-50/50 dark:bg-zinc-900/40">
                  <TableRow>
                    <TableHead className="w-[100px] pl-6 py-3 font-semibold text-zinc-500 text-sm">
                      Invoice
                    </TableHead>
                    <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                      Client
                    </TableHead>
                    <TableHead className="py-3 font-semibold text-zinc-500 text-sm">
                      Date
                    </TableHead>
                    <TableHead className="py-3 font-semibold text-zinc-500 text-sm text-right">
                      Amount
                    </TableHead>
                    <TableHead className="pr-6 py-3 font-semibold text-zinc-500 text-sm text-center w-[120px]">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentInvoices.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-12 text-zinc-400 dark:text-zinc-500"
                      >
                        No invoices found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    recentInvoices.map((invoice) => (
                      <TableRow
                        key={invoice.id}
                        className="hover:bg-zinc-50/40 dark:hover:bg-zinc-900/20 transition-colors"
                      >
                        <TableCell className="font-semibold text-zinc-900 dark:text-zinc-100 pl-6 py-3.5">
                          <Link
                            href={`/invoices/${invoice.id}`}
                            target="_blank"
                            className="flex items-center gap-2 hover:text-primary transition-colors cursor-pointer"
                          >
                            <FileText className="size-3.5 text-zinc-400" />
                            {invoice.invoiceNo}
                          </Link>
                        </TableCell>
                        <TableCell className="text-zinc-600 dark:text-zinc-300 py-3.5 font-medium">
                          {invoice.clientName}
                        </TableCell>
                        <TableCell className="text-zinc-400 dark:text-zinc-500 py-3.5 text-sm">
                          {invoice.date}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-zinc-900 dark:text-zinc-100 py-3.5">
                          ₹
                          {(invoice.amount + invoice.gstAmount).toLocaleString(
                            "en-IN",
                            { minimumFractionDigits: 2 },
                          )}
                        </TableCell>
                        <TableCell className="text-center pr-6 py-3.5">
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
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* ── Right Column: Status Breakdown ── */}
        <div className="space-y-6">
          {/* Payment Status Analysis */}
          <Card className="border-zinc-200/80 dark:border-zinc-800 shadow-sm overflow-hidden">
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-bold">
                Status Breakdown
              </CardTitle>
              <CardDescription className="text-sm">
                Invoice status distribution percentage.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Stacked Progress Bar */}
              <div className="space-y-2">
                <div className="w-full h-3.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden flex shadow-inner border border-zinc-200/10">
                  {stats.totalCount > 0 ? (
                    <>
                      <div
                        style={{ width: `${(stats.paidCount / total) * 100}%` }}
                        className="bg-emerald-500 transition-all duration-500 hover:opacity-90"
                        title={`Paid: ${stats.paidCount}`}
                      />
                      <div
                        style={{
                          width: `${(stats.pendingCount / total) * 100}%`,
                        }}
                        className="bg-amber-500 transition-all duration-500 hover:opacity-90"
                        title={`Pending: ${stats.pendingCount}`}
                      />
                      <div
                        style={{
                          width: `${(stats.overdueCount / total) * 100}%`,
                        }}
                        className="bg-red-500 transition-all duration-500 hover:opacity-90"
                        title={`Overdue: ${stats.overdueCount}`}
                      />
                    </>
                  ) : (
                    <div className="w-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center  text-zinc-400">
                      No Invoices
                    </div>
                  )}
                </div>
              </div>

              {/* Legend with counts and percentages */}
              <div className="space-y-2.5 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/60">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                      Paid Invoices
                    </span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {stats.paidCount} ({paidPct}%)
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                      Pending Invoices
                    </span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {stats.pendingCount} ({pendingPct}%)
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="font-semibold text-zinc-600 dark:text-zinc-300">
                      Overdue Invoices
                    </span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {stats.overdueCount} ({overduePct}%)
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Invoice Dialog ── */}
      <InvoiceDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
