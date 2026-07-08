"use client";

import { useActionState } from "react";
import { saveCompanyAction, type CompanyResult } from "@/actions/company";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Building2, CheckCircle2, Landmark } from "lucide-react";

export interface CompanyData {
  name: string;
  email: string;
  phonenumber: string;
  website: string;
  hsnnumber: string;
  gstnumber: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  bankname: string;
  accountnumber: string;
  ifsc: string;
  branch: string;
  accountholdername: string;
}

interface CompanyFormProps {
  initialData: CompanyData | null;
}

export function CompanyForm({ initialData }: CompanyFormProps) {
  const [state, formAction, isPending] = useActionState<CompanyResult | null, FormData>(
    saveCompanyAction,
    null,
  );

  const d = initialData;
  const inputCls =
    "mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20";
  const labelCls = "text-sm font-semibold text-zinc-700 dark:text-zinc-300";

  return (
    <form action={formAction} className="space-y-6">
      {/* ── Basic Info ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Company Details
              </CardTitle>
              <CardDescription className="text-sm">
                This information will appear on all generated invoices.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Name */}
          <div>
            <Label htmlFor="name" className={labelCls}>
              Company Name *
            </Label>
            <Input
              id="name"
              name="name"
              required
              placeholder="e.g. DigitalDose Pvt. Ltd."
              defaultValue={d?.name ?? ""}
              className={inputCls}
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="email" className={labelCls}>
                Email *
              </Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="billing@company.com"
                defaultValue={d?.email ?? ""}
                className={inputCls}
              />
            </div>
            <div>
              <Label htmlFor="phonenumber" className={labelCls}>
                Phone Number
              </Label>
              <Input
                id="phonenumber"
                name="phonenumber"
                type="tel"
                maxLength={10}
                minLength={10}
                placeholder="e.g. 9876543210"
                defaultValue={d?.phonenumber ?? ""}
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, "");
                }}
                className={inputCls}
              />
            </div>
          </div>

          {/* Website */}
          <div>
            <Label htmlFor="website" className={labelCls}>
              Website
            </Label>
            <Input
              id="website"
              name="website"
              placeholder="https://www.company.com"
              defaultValue={d?.website ?? ""}
              className={inputCls}
            />
          </div>

          {/* HSN & GST */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="hsnnumber" className={labelCls}>
                HSN Number
              </Label>
              <Input
                id="hsnnumber"
                name="hsnnumber"
                placeholder="e.g. 998314"
                defaultValue={d?.hsnnumber ?? ""}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <Label htmlFor="gstnumber" className={labelCls}>
                GSTIN
              </Label>
              <Input
                id="gstnumber"
                name="gstnumber"
                maxLength={15}
                placeholder="22ABCDE1234F1Z5"
                defaultValue={d?.gstnumber ?? ""}
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Address ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
            Registered Address
          </CardTitle>
          <CardDescription className="text-sm">
            Appears on invoice headers and footers.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Street */}
          <div>
            <Label htmlFor="street" className={labelCls}>
              Street / Building
            </Label>
            <Input
              id="street"
              name="street"
              placeholder="123, MG Road, 2nd Floor"
              defaultValue={d?.street ?? ""}
              className={inputCls}
            />
          </div>

          {/* City & State */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="city" className={labelCls}>
                City
              </Label>
              <Input
                id="city"
                name="city"
                placeholder="Mumbai"
                defaultValue={d?.city ?? ""}
                className={inputCls}
              />
            </div>
            <div>
              <Label htmlFor="state" className={labelCls}>
                State
              </Label>
              <Input
                id="state"
                name="state"
                placeholder="Maharashtra"
                defaultValue={d?.state ?? ""}
                className={inputCls}
              />
            </div>
          </div>

          {/* Pincode */}
          <div className="sm:w-1/2">
            <Label htmlFor="pincode" className={labelCls}>
              Pincode
            </Label>
            <Input
              id="pincode"
              name="pincode"
              maxLength={6}
              placeholder="400001"
              defaultValue={d?.pincode ?? ""}
              className={`${inputCls} font-mono`}
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Bank Details ── */}
      <Card className="border-zinc-200/80 dark:border-zinc-800">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Landmark className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Bank Details
              </CardTitle>
              <CardDescription className="text-sm">
                Payment information printed on invoices.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Bank Name & Account Type */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bankname" className={labelCls}>
                Bank Name
              </Label>
              <Input
                id="bankname"
                name="bankname"
                placeholder="e.g. HDFC Bank"
                defaultValue={d?.bankname ?? ""}
                className={inputCls}
              />
            </div>
            <div>
              <Label htmlFor="accountholdername" className={labelCls}>
                Account Holder Name
              </Label>
              <Input
                id="accountholdername"
                name="accountholdername"
                placeholder="e.g. DigitalDose Pvt. Ltd."
                defaultValue={d?.accountholdername ?? ""}
                className={inputCls}
              />
            </div>
          </div>

          {/* Account Number */}
          <div>
            <Label htmlFor="accountnumber" className={labelCls}>
              Account Number
            </Label>
            <Input
              id="accountnumber"
              name="accountnumber"
              placeholder="e.g. 1234567890123"
              defaultValue={d?.accountnumber ?? ""}
              className={`${inputCls} font-mono`}
            />
          </div>

          {/* IFSC & Branch */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="ifsc" className={labelCls}>
                IFSC Code
              </Label>
              <Input
                id="ifsc"
                name="ifsc"
                maxLength={11}
                placeholder="HDFC0001234"
                defaultValue={d?.ifsc ?? ""}
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
            <div>
              <Label htmlFor="branch" className={labelCls}>
                Branch
              </Label>
              <Input
                id="branch"
                name="branch"
                placeholder="e.g. Andheri West, Mumbai"
                defaultValue={d?.branch ?? ""}
                className={inputCls}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ── Footer ── */}
      <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 px-5 py-4">
        <div>
          {state?.success && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="size-4" />
              Company details saved successfully.
            </p>
          )}
          {state?.error && (
            <p className="text-sm text-red-500">{state.error}</p>
          )}
        </div>
        <Button
          id="save-company-btn"
          type="submit"
          disabled={isPending}
          className="bg-primary hover:bg-primary/90 text-primary-foreground h-9 min-w-[130px]"
        >
          {isPending ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
