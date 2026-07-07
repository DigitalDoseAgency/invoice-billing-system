"use client";

import { createInvoiceAction, getInvoiceMetadataAction } from "@/actions/invoice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionState, useCallback, useEffect, useState } from "react";

const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "online", label: "Online" },
];

const GST_RATES = [
  { value: "0", label: "0% – Exempt" },
  { value: "5", label: "5% GST" },
  { value: "12", label: "12% GST" },
  { value: "18", label: "18% GST" },
  { value: "28", label: "28% GST" },
];

/* ─── Shared input / select styles ──────────────────────────────────────── */
const fieldCls =
  "mt-1 h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50/40 dark:bg-zinc-900/40 px-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors";

const labelCls = "text-sm font-semibold text-zinc-700 dark:text-zinc-300";

/* ─── Props ──────────────────────────────────────────────────────────────── */
interface InvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/* ─── Component ──────────────────────────────────────────────────────────── */
export function InvoiceDialog({ open, onOpenChange }: InvoiceDialogProps) {
  const [companies, setCompanies] = useState<{ id: string; name: string }[]>([]);
  const [services, setServices] = useState<{ id: string; name: string }[]>([]);

  const [amount, setAmount] = useState<number | "">("");
  const [gst, setGst] = useState<number | "">("");
  const [advance, setAdvance] = useState<number | "">("");

  const amountVal = typeof amount === "number" ? amount : 0;
  const gstVal = typeof gst === "number" ? gst : 0;
  const advanceVal = typeof advance === "number" ? advance : 0;

  const gstAmount = amountVal * (gstVal / 100);
  const totalAmount = amountVal + gstAmount;
  const dueAmount = Math.max(0, totalAmount - advanceVal);

  const [state, formAction, isPending] = useActionState(
    createInvoiceAction,
    null,
  );

  const handleOpenChange = useCallback(
    (val: boolean) => {
      onOpenChange(val);
      if (!val) {
        setAmount("");
        setGst("");
        setAdvance("");
      }
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (open) {
      getInvoiceMetadataAction().then((data) => {
        setCompanies(data.clients);
        setServices(data.services);
      });
    }
  }, [open]);

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        handleOpenChange(false);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [state?.success, handleOpenChange]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="min-w-2xl  bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 p-0 rounded-2xl shadow-2xl overflow-hidden">
        {/* Gradient header bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-violet-500 via-indigo-500 to-sky-500" />

        <div className="px-6 pb-6 pt-4">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
              {/* Invoice icon */}
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-4 h-4"
                >
                  <path
                    fillRule="evenodd"
                    d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V7.414A2 2 0 0017.414 6L14 2.586A2 2 0 0012.586 2H4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm0 4a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm0 4a1 1 0 011-1h3a1 1 0 110 2H7a1 1 0 01-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              New Invoice
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
              Fill in the details below to generate a new tax invoice.
            </DialogDescription>
          </DialogHeader>

          {/* ── Error banner ─────────────────────────────────────────────── */}
          {state && !state.success && state.error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4 shrink-0"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1 9a1 1 0 01-1-1v-4a1 1 0 112 0v4a1 1 0 01-1 1z"
                  clipRule="evenodd"
                />
              </svg>
              {state.error}
            </div>
          )}

          <form action={formAction} className="space-y-4">
            {/* ── Row 1: Company & Service selects ──────────────────────── */}
            <div className="grid grid-cols-2 gap-4">
              {/* Company */}
              <div>
                <Label htmlFor="inv-companyId" className={labelCls}>
                  Company *
                </Label>
                <select
                  id="inv-companyId"
                  name="companyId"
                  required
                  defaultValue=""
                  className={fieldCls}
                >
                  <option value="" disabled>
                    Select company…
                  </option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Service */}
              <div>
                <Label htmlFor="inv-serviceId" className={labelCls}>
                  Service *
                </Label>
                <select
                  id="inv-serviceId"
                  name="serviceId"
                  required
                  defaultValue=""
                  className={fieldCls}
                >
                  <option value="" disabled>
                    Select service…
                  </option>
                  {services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* ── Row 2: Due Date ─────────────────────────── */}
            <div>
              <Label htmlFor="inv-dueDate" className={labelCls}>
                Due Date *
              </Label>
              <Input
                id="inv-dueDate"
                name="dueDate"
                type="date"
                required
                className={fieldCls}
              />
            </div>

            {/* ── Row 3: Amount & GST ────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-4">
              {/* Amount */}
              <div>
                <Label htmlFor="inv-amount" className={labelCls}>
                  Amount (₹) *
                </Label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-400 text-sm">
                    ₹
                  </span>
                  <Input
                    id="inv-amount"
                    name="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAmount(val === "" ? "" : Number(val));
                    }}
                    className="h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50/40 dark:bg-zinc-900/40 pl-7 pr-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {/* GST */}
              <div>
                <Label htmlFor="inv-gst" className={labelCls}>
                  GST Rate *
                </Label>
                <select
                  id="inv-gst"
                  name="gst"
                  required
                  value={gst}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGst(val === "" ? "" : Number(val));
                  }}
                  className={fieldCls}
                >
                  <option value="" disabled>
                    Select GST…
                  </option>
                  <option value="0">0% – Exempt</option>
                  {GST_RATES.filter(g => g.value !== "0").map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Hidden Input for GST Amount (calculated on client) */}
            <input type="hidden" name="gstAmount" value={gstAmount.toFixed(2)} />

            {/* ── Row 4: Advance Paid & Due Amount ────────────────────────── */}
            <div className="grid grid-cols-2 gap-4">
              {/* Advance Paid */}
              <div>
                <Label htmlFor="inv-advanceAmount" className={labelCls}>
                  Advance Paid (₹)
                </Label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-400 text-sm">
                    ₹
                  </span>
                  <Input
                    id="inv-advanceAmount"
                    name="advanceAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    value={advance}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAdvance(val === "" ? "" : Number(val));
                    }}
                    className="h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50/40 dark:bg-zinc-900/40 pl-7 pr-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {/* Due Amount */}
              <div>
                <Label htmlFor="inv-dueAmount" className={labelCls}>
                  Due Amount (₹)
                </Label>
                <div className="relative mt-1">
                  <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-400 text-sm">
                    ₹
                  </span>
                  <Input
                    id="inv-dueAmount"
                    name="dueAmount"
                    type="number"
                    readOnly
                    value={dueAmount.toFixed(2)}
                    className="h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-100/50 dark:bg-zinc-800/50 pl-7 pr-3 text-sm text-zinc-500 dark:text-zinc-400 focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* ── Row 5: Payment Method & Status ──────────────────────────── */}
            <div className="grid grid-cols-2 gap-4">
              {/* Payment Method */}
              <div>
                <Label htmlFor="inv-paymentMethod" className={labelCls}>
                  Payment Method *
                </Label>
                <select
                  id="inv-paymentMethod"
                  name="paymentMethod"
                  required
                  defaultValue=""
                  className={fieldCls}
                >
                  <option value="" disabled>
                    Select payment method…
                  </option>
                  {PAYMENT_METHODS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status */}
              <div>
                <Label htmlFor="inv-status" className={labelCls}>
                  Status *
                </Label>
                <select
                  id="inv-status"
                  name="status"
                  required
                  defaultValue="Pending"
                  className={fieldCls}
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>

            {/* ── Description ───────────────────────────────────────────── */}
            <div>
              <Label htmlFor="inv-description" className={labelCls}>
                Description
              </Label>
              <textarea
                id="inv-description"
                name="description"
                rows={3}
                placeholder="Describe the scope of work or any additional notes…"
                className="mt-1 w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50/40 dark:bg-zinc-900/40 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors resize-none"
              />
            </div>

            {/* ── Footer actions ────────────────────────────────────────── */}
            <DialogFooter className="pt-4 border-t border-zinc-100 dark:border-zinc-800 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
                className="h-9"
              >
                Cancel
              </Button>
              <Button
                id="inv-submit"
                type="submit"
                disabled={isPending}
                className="h-9 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-sm"
              >
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    Creating…
                  </span>
                ) : (
                  "Create Invoice"
                )}
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
