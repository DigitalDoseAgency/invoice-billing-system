import { getInvoiceById } from "@/lib/services/invoice.service";
import { getCompany } from "@/lib/services/company.service";
import { Admin } from "@/models/admin";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Phone, Mail, Globe } from "lucide-react";
import { PrintButton } from "@/components/invoice/PrintButton";
import { getSession } from "@/lib/session";
import type { IClient } from "@/models/client";
import type { IService } from "@/models/service";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const invoice = await getInvoiceById(id);
  
  if (invoice) {
    const client = invoice.company as unknown as IClient | null;
    const clientName = client?.name ? ` - ${client.name}` : "";
    return {
      title: `${invoice.invoice_no}${clientName}`,
      description: "View and print invoice billing details.",
    };
  }

  return {
    title: "Invoice Details | Invoice Generator",
    description: "View and print invoice billing details.",
  };
}

export default async function InvoiceDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const [invoice, company, rawAdmin, session] = await Promise.all([
    getInvoiceById(id),
    getCompany(),
    Admin.findOne().lean(),
    getSession(),
  ]);

  if (!invoice) {
    notFound();
  }

  const isLoggedIn = !!session?.adminId;

  const client = invoice.company as unknown as IClient | null;
  const service = invoice.service as unknown as IService | null;
  const adminName = rawAdmin?.adminname ?? "SHUBHAM RATHOD";

  // Derive math
  const subtotal = invoice.amount;
  const gstRate = invoice.gst;
  const gstAmount = invoice.gst_amount ?? 0;
  const totalAmount = subtotal + gstAmount;
  const advancePaid = invoice.advance_amount ?? 0;
  const dueBalance = invoice.due_amount ?? 0;

  const getGstStateCode = (gst?: string) => {
    if (!gst) return "";
    const code = gst.trim().substring(0, 2);
    return /^\d+$/.test(code) ? code : "";
  };
  const compState = company?.address?.state?.trim().toLowerCase();
  const cliState = client?.address?.state?.trim().toLowerCase();
  const isIntrastate =
    (compState && cliState && compState === cliState) ||
    (company?.gstnumber &&
      client?.gstnumber &&
      getGstStateCode(company.gstnumber) ===
        getGstStateCode(client.gstnumber)) ||
    !compState ||
    !cliState;

  // Format dates to exact "DD MMM, YYYY" (e.g. "04 Sep, 2025")
  const formatDate = (dateVal: Date) => {
    const d = new Date(dateVal);
    const day = String(d.getDate()).padStart(2, "0");
    const months = [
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
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month}, ${year}`;
  };

  const invoiceDateStr = formatDate(invoice.invoice_date);
  const dueDateStr = formatDate(invoice.due_date);

  // Split name for signature fallback
  const signatoryName = adminName.toUpperCase();

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 font-montserrat">
      {/* Google Fonts Injection */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@700&family=Montserrat:wght@400;500;600;700;800;900&display=swap');
            .font-montserrat {
              font-family: 'Montserrat', sans-serif;
            }
            .font-signature {
              font-family: 'Dancing Script', cursive;
            }
            .print-bg-orange {
              background-color: #E0533C !important;
              color: white !important;
            }
            .print-border-orange {
              border-bottom-width: 2px !important;
              border-bottom-color: #E0533C !important;
              border-bottom-style: solid !important;
            }
            /* Enhanced Logo & Signature styles */
            .invoice-logo {
              height: 3.5rem; /* ~56px */
              width: auto;
              object-fit: contain;
              pointer-events: none;
              user-select: none;
              transition: filter 0.2s ease;
            }
            .dark .invoice-logo {
              filter: brightness(0) invert(1);
            }
            .invoice-signature {
              max-height: 6rem; /* ~96px */
              width: auto;
              object-fit: contain;
              pointer-events: none;
              user-select: none;
              transition: filter 0.2s ease;
            }
            .dark .invoice-signature {
              filter: invert(1);
            }
            /* A4 layout constraints for printing */
            @media print {
              @page {
                size: A4 portrait !important;
                margin: 0 !important;
              }
              html, body {
                width: 210mm !important;
                height: 297mm !important;
                margin: 0 !important;
                padding: 0 !important;
                overflow: hidden !important;
                background: white !important;
                color: black !important;
                font-family: 'Montserrat', sans-serif !important;
              }
              /* Hide layout frames and dashboard sidebar/topbar shell */
              aside,
              header,
              nav,
              .no-print,
              [data-sidebar="sidebar"] {
                display: none !important;
              }
              /* Reset wrappers and scroll contexts outside print container */
              html,
              body,
              main,
              div[data-radix-scroll-area-viewport],
              [data-sidebar="wrapper"],
              .min-h-screen:not(.print-container) {
                display: block !important;
                padding: 0 !important;
                margin: 0 !important;
                width: auto !important;
                height: auto !important;
                border: none !important;
                background: transparent !important;
                box-shadow: none !important;
              }
              .print-container {
                display: flex !important;
                flex-direction: column !important;
                justify-content: space-between !important;
                width: 210mm !important;
                height: 297mm !important;
                max-height: 297mm !important;
                padding: 12mm 15mm !important;
                margin: 0 !important;
                box-sizing: border-box !important;
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
                right: 0 !important;
                bottom: 0 !important;
                z-index: 9999 !important;
                background: white !important;
                page-break-after: avoid !important;
                page-break-before: avoid !important;
                page-break-inside: avoid !important;
                overflow: hidden !important;
              }
              /* Force background colors to print */
              * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              /* Force original colors on logo and signature for printing */
              .invoice-logo {
                filter: none !important;
                height: 3.5rem !important;
              }
              .invoice-signature {
                filter: none !important;
                max-height: 6rem !important;
              }
            }
          `,
        }}
      />

      {/* ── Top Toolbar (Hidden during print) ── */}
      <div className="flex items-center justify-between gap-4 no-print border-b border-zinc-200 dark:border-zinc-800 pb-4 pt-4">
        {isLoggedIn ? (
          <Link
            href="/invoices"
            className="flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors font-semibold"
          >
            <ArrowLeft className="size-4" />
            Back to Invoices
          </Link>
        ) : (
          <div />
        )}
        <PrintButton />
      </div>

      {/* ── Invoice Document Body (A4 sheet container) ── */}
      <div className="print-container bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-none shadow-xl p-12 relative flex flex-col justify-between overflow-hidden min-h-[297mm]">
        {/* SVG Header Accents */}
        <div className="absolute top-0 right-0 left-0 w-full h-[60px] pointer-events-none z-0">
          <svg
            viewBox="0 0 800 60"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            {/* Orange slant */}
            <polygon points="0,0 0,50 800,50 800,0" fill="#E0533C" />
            {/* Black slant */}
            <polygon points="370,0 440,70 800,60 800,0" fill="#18181b" />
          </svg>
        </div>

        {/* SVG Footer Accents */}
        <div className="absolute bottom-0 right-0 left-0 w-full h-[60px] pointer-events-none z-0">
          <svg
            viewBox="0 0 800 60"
            className="w-full h-full"
            preserveAspectRatio="none"
          >
            {/* Black slant */}
            <polygon points="0,0 450,0 500,60 0,60" fill="#18181b" />
            {/* Orange slant */}
            <polygon points="462,15 800,15 800,60 500,60" fill="#E0533C" />
          </svg>
        </div>

        <div className="space-y-6 z-10 relative">
          {/* Logo & Invoice Details Row */}
          <div className="flex justify-between items-start pt-4">
            {/* Logo */}
            <div className="h-20 flex items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png?v=1.2"
                alt={company?.name ?? "Company Logo"}
                className="invoice-logo"
              />
            </div>

            {/* Document Details */}
            <div className="text-right">
              <h1 className="text-3xl pt-4 font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-wide leading-none ">
                Tax Invoice
              </h1>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm text-zinc-950 dark:text-zinc-50 font-medium">
                <span className="text-left text-zinc-950 dark:text-zinc-50">
                  Invoice No:
                </span>
                <span className="text-right text-zinc-950 dark:text-zinc-50 font-bold">
                  #{invoice.invoice_no.replace("INV-", "")}
                </span>

                <span className="text-left text-zinc-950 dark:text-zinc-50">
                  Due Date:
                </span>
                <span className="text-right text-zinc-950 dark:text-zinc-50 font-bold">
                  {dueDateStr}
                </span>

                <span className="text-left text-zinc-950 dark:text-zinc-50">
                  Invoice Date:
                </span>
                <span className="text-right text-zinc-950 dark:text-zinc-50 font-bold">
                  {invoiceDateStr}
                </span>
              </div>
            </div>
          </div>

          {/* Billing Info sections */}
          <div className="space-y-4">
            {/* Invoice From */}
            <div className="text-sm">
              <h3 className="font-bold text-zinc-950 dark:text-zinc-50 uppercase tracking-wide">
                Invoice From: {company?.name ?? "DIGITALDOSE"}
              </h3>
              {company?.gstnumber && (
                <p className="text-zinc-950 dark:text-zinc-50 mt-1">
                  GST No:{" "}
                  <span className="font-bold text-zinc-950 dark:text-zinc-50 uppercase">
                    {company.gstnumber}
                  </span>
                </p>
              )}
              <p className="text-zinc-950 dark:text-zinc-50 mt-0.5 leading-relaxed max-w-lg">
                Address:{" "}
                {[
                  company?.address?.street,
                  company?.address?.city,
                  company?.address?.state,
                  company?.address?.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>

            {/* Invoice To */}
            <div className="text-sm">
              <h3 className="font-bold text-zinc-950 dark:text-zinc-50 uppercase tracking-wide">
                Invoice To: {client?.name ?? "CLIENT COMPANY"}
              </h3>
              {client?.pannumber && (
                <p className="text-zinc-950 dark:text-zinc-50 mt-1 uppercase">
                  Pan No:{" "}
                  <span className="font-bold text-zinc-950 dark:text-zinc-50">
                    {client.pannumber}
                  </span>
                </p>
              )}
              {client?.gstnumber && (
                <p className="text-zinc-950 dark:text-zinc-50 mt-1">
                  GST No:{" "}
                  <span className="font-bold text-zinc-950 dark:text-zinc-50 uppercase">
                    {client.gstnumber}
                  </span>
                </p>
              )}
              {client?.phonenumber && (
                <p className="text-zinc-950 dark:text-zinc-50 mt-0.5">
                  Phone:{" "}
                  <span className="text-zinc-950 dark:text-zinc-50">
                    {client.phonenumber}
                  </span>
                </p>
              )}
              {client?.email && (
                <p className="text-zinc-950 dark:text-zinc-50 mt-0.5">
                  Email:{" "}
                  <span className="text-zinc-950 dark:text-zinc-50 font-medium">
                    {client.email}
                  </span>
                </p>
              )}
              <p className="text-zinc-950 dark:text-zinc-50 mt-0.5 leading-relaxed max-w-lg">
                Address:{" "}
                {[
                  client?.address?.street,
                  client?.address?.city,
                  client?.address?.state,
                  client?.address?.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="pt-2">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="text-white font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-4 bg-[#E0533C] print-bg-orange">
                    Description
                  </th>
                  <th className="py-2.5 px-4 text-center w-[160px] bg-[#E0533C] print-bg-orange">
                    HSN Code
                  </th>
                  <th className="py-2.5 px-4 text-right w-[160px] bg-[#E0533C] print-bg-orange">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b-2 border-[#E0533C] print-border-orange font-semibold text-zinc-950 dark:text-zinc-50">
                  <td className="py-4 px-4">
                    <p className="font-semibold text-zinc-950 dark:text-zinc-50">
                      {service?.name ?? "General Service"}
                    </p>
                    {invoice.desc && (
                      <p className="text-sm text-zinc-900 dark:text-zinc-100 font-medium mt-1 leading-normal">
                        {invoice.desc}
                      </p>
                    )}
                  </td>
                  <td className="py-4 px-4 text-center font-mono text-zinc-950 dark:text-zinc-50">
                    {company?.hsnnumber ?? "998314"}
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-bold text-zinc-950 dark:text-zinc-50">
                    Rs {subtotal.toLocaleString("en-IN")}/-
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Lower Grid (Calculations & Signatory) */}
          <div className="grid grid-cols-2 gap-8 pt-4">
            {/* Left Column: T&C and Contact info */}
            <div className="space-y-4">
              {/* Payment Method */}
              <div className="text-sm">
                <h4 className="font-extrabold text-zinc-950 dark:text-zinc-50 uppercase tracking-wide">
                  Payment Method{" "}
                  {invoice.payment_method === "online" ? "GPAY" : "CASH"}
                </h4>
              </div>

              {/* Terms and Conditions */}
              <div className="text-sm leading-normal max-w-sm">
                <h4 className="font-extrabold text-zinc-950 dark:text-zinc-50 uppercase tracking-wide mb-1">
                  Terms And Conditions
                </h4>
                <p className="text-zinc-950 dark:text-zinc-50 text-sm leading-relaxed">
                  Please send payment within 07 days of receiving this invoice.
                  There will be 10% interest charge per month on late invoice.
                </p>
              </div>

              {/* Thank you */}
              <div className="text-sm">
                <h4 className="font-extrabold text-zinc-950 dark:text-zinc-50 uppercase tracking-wider">
                  Thank You For Your Business
                </h4>
              </div>

              {/* Contact Icons */}
              <div className="space-y-1.5  text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {company?.phonenumber && (
                  <div className="flex items-center gap-2">
                    <span className="size-6 rounded-full bg-[#E0533C] text-white flex items-center justify-center">
                      <Phone className="size-4" />
                    </span>
                    <span>{company.phonenumber}</span>
                  </div>
                )}
                {company?.email && (
                  <div className="flex items-center gap-2">
                    <span className="size-6 rounded-full bg-[#E0533C] text-white flex items-center justify-center">
                      <Mail className="size-4" />
                    </span>
                    <span>{company.email}</span>
                  </div>
                )}
                {company?.website && (
                  <div className="flex items-center gap-2">
                    <span className="size-6 rounded-full bg-[#E0533C] text-white flex items-center justify-center">
                      <Globe className="size-4" />
                    </span>
                    <span className="font-mono">
                      {company.website
                        .replace("https://", "")
                        .replace("http://", "")}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Calculations */}
            <div className="flex flex-col items-end justify-start space-y-4">
              <div className="w-64  font-semibold text-zinc-950 dark:text-zinc-50 space-y-2">
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                    Rs {subtotal.toLocaleString("en-IN")}/-
                  </span>
                </div>
                {isIntrastate ? (
                  <>
                    <div className="flex justify-between">
                      <span>CGST ({gstRate / 2}%)</span>
                      <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                        Rs {(gstAmount / 2).toLocaleString("en-IN")}/-
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>SGST ({gstRate / 2}%)</span>
                      <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                        Rs {(gstAmount / 2).toLocaleString("en-IN")}/-
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between">
                    <span>IGST ({gstRate}%)</span>
                    <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                      Rs {gstAmount.toLocaleString("en-IN")}/-
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Advance</span>
                  <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                    Rs {advancePaid.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Due Amount</span>
                  <span className="text-zinc-950 dark:text-zinc-50 font-bold font-mono text-left w-28 ">
                    Rs {dueBalance.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Total Box */}
              <div className="w-64 bg-[#E0533C] print-bg-orange text-white font-black text-sm px-4 py-2 flex justify-between rounded-none shadow-sm">
                <span>Total</span>
                <span className="font-mono text-left w-[96px] ">
                  Rs {totalAmount.toLocaleString("en-IN")}/-
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer (Bank details on the bottom-left, Signature on the bottom-right) */}
        <div className="flex justify-between items-end pb-4 z-10 relative ">
          {/* Bank Details */}
          {company?.bankdetails?.bankname ? (
            <div className="text-sm text-zinc-950 dark:text-zinc-50 font-medium leading-relaxed w-96">
              <h4 className="font-extrabold text-zinc-950 dark:text-zinc-50 uppercase tracking-wide mb-1 font-sans">
                Bank Details
              </h4>
              <div className="grid grid-cols-[130px_1fr] gap-y-0.5 font-mono">
                <span className="text-zinc-950 dark:text-zinc-50">
                  Bank Name:
                </span>
                <span className="text-zinc-950 dark:text-zinc-50 font-semibold">
                  {company.bankdetails.bankname}
                </span>
                <span className="text-zinc-950 dark:text-zinc-50">
                  Account No:
                </span>
                <span className="text-zinc-950 dark:text-zinc-50 font-bold">
                  {company.bankdetails.accountnumber}
                </span>
                <span className="text-zinc-950 dark:text-zinc-50">
                  IFSC Code:
                </span>
                <span className="text-zinc-950 dark:text-zinc-50 font-semibold">
                  {company.bankdetails.ifsc}
                </span>
                <span className="text-zinc-950 dark:text-zinc-50">
                  Account Holder:
                </span>
                <span className="text-zinc-950 dark:text-zinc-50 font-semibold">
                  {company.bankdetails.accountholdername}
                </span>
              </div>
            </div>
          ) : (
            <div />
          )}

          {/* Signature Section */}
          <div className="text-center w-52">
            {/* Signature Image */}
            <div className="h-24 flex items-end justify-center pb-1 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/signature.png?v=1.2"
                alt="Authorized Signature"
                className="invoice-signature"
              />
            </div>
            <div className="border-t border-zinc-950 dark:border-zinc-50 pt-1.5 space-y-0.5">
              <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 uppercase tracking-wider font-montserrat">
                {signatoryName}
              </p>
              <p className="text-sm font-bold text-zinc-950 dark:text-zinc-50 uppercase tracking-widest font-montserrat">
                Founder
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
