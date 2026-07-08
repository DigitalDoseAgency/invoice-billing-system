"use client";
import { createClientAction, ClientResult } from "@/actions/client";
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
import { useActionState, useEffect } from "react";

interface ClientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export function ClientDialog({ open, onOpenChange }: ClientDialogProps) {
  const [state, formAction, isPending] = useActionState<
    ClientResult | null,
    FormData
  >(createClientAction, null);

  useEffect(() => {
    if (state?.success) {
      onOpenChange(false);
    }
  }, [state?.success, onOpenChange]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-2xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Add Client Profile
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
            Create a new client with tax registration parameters.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4 my-2">
          {/* Company Name */}
          <div>
            <Label
              htmlFor="add-name"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Company Name *
            </Label>
            <Input
              id="add-name"
              name="name"
              required
              placeholder="e.g. Acme Tech Pvt Ltd"
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="add-email"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Billing Email *
              </Label>
              <Input
                id="add-email"
                name="email"
                type="email"
                required
                placeholder="accounts@company.com"
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
            <div>
              <Label
                htmlFor="add-phonenumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Phone Number *
              </Label>
              <Input
                id="add-phonenumber"
                name="phonenumber"
                type="tel"
                required
                maxLength={10}
                minLength={10}
                placeholder="e.g. 9876543210"
                onInput={(e) => {
                  e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, "");
                }}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
          </div>

          {/* PAN & GST */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="add-pannumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                PAN Number *
              </Label>
              <Input
                id="add-pannumber"
                name="pannumber"
                required
                placeholder="ABCDE1234F"
                maxLength={10}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono uppercase"
              />
            </div>
            <div>
              <Label
                htmlFor="add-gstnumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                GSTIN Number (Optional)
              </Label>
              <Input
                id="add-gstnumber"
                name="gstnumber"
                placeholder="27ABCDE1234F1Z5"
                maxLength={15}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono uppercase"
              />
            </div>
          </div>

          {/* Street */}
          <div>
            <Label
              htmlFor="add-street"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Street / Building *
            </Label>
            <Input
              id="add-street"
              name="street"
              required
              placeholder="e.g. 101, Tech Park, Bandra Kurla Complex"
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* City & State */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="add-city"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                City *
              </Label>
              <Input
                id="add-city"
                name="city"
                required
                placeholder="Mumbai"
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
            <div>
              <Label
                htmlFor="add-state"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                State *
              </Label>
              <Input
                id="add-state"
                name="state"
                required
                placeholder="Maharashtra"
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
          </div>

          {/* Pincode */}
          <div>
            <Label
              htmlFor="add-pincode"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Pincode *
            </Label>
            <Input
              id="add-pincode"
              name="pincode"
              required
              placeholder="400051"
              maxLength={6}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-md px-3 py-2">
              {state.error}
            </p>
          )}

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
              type="submit"
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-9"
            >
              {isPending ? "Creating…" : "Create Profile"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
