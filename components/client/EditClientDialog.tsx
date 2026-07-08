"use client";

import { useActionState, useEffect } from "react";
import { updateClientAction, ClientResult } from "@/actions/client";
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
import type { ClientRow } from "./ClientsView";

interface EditClientDialogProps {
  client: ClientRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditClientDialog({
  client,
  open,
  onOpenChange,
}: EditClientDialogProps) {
  // Bind the client id so the action receives it as the first arg
  const boundAction = client
    ? updateClientAction.bind(null, client.id)
    : updateClientAction.bind(null, "");

  const [state, formAction, isPending] = useActionState<
    ClientResult | null,
    FormData
  >(boundAction, null);

  // Close dialog on success
  useEffect(() => {
    if (state?.success) {
      onOpenChange(false);
    }
  }, [state?.success, onOpenChange]);

  if (!client) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 p-6 rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Edit Client Profile
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
            Update billing and registration details.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4 my-2">
          {/* Company Name */}
          <div>
            <Label
              htmlFor="edit-name"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Company Name *
            </Label>
            <Input
              id="edit-name"
              name="name"
              required
              defaultValue={client.companyName}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="edit-email"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Billing Email *
              </Label>
              <Input
                id="edit-email"
                name="email"
                type="email"
                required
                defaultValue={client.email}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
            <div>
              <Label
                htmlFor="edit-phonenumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                Phone Number *
              </Label>
              <Input
                id="edit-phonenumber"
                name="phonenumber"
                type="tel"
                required
                maxLength={10}
                minLength={10}
                placeholder="e.g. 9876543210"
                defaultValue={client.phoneNumber}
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
                htmlFor="edit-pannumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                PAN Number *
              </Label>
              <Input
                id="edit-pannumber"
                name="pannumber"
                required
                maxLength={10}
                defaultValue={client.panNumber}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono uppercase"
              />
            </div>
            <div>
              <Label
                htmlFor="edit-gstnumber"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                GSTIN (Optional)
              </Label>
              <Input
                id="edit-gstnumber"
                name="gstnumber"
                maxLength={15}
                defaultValue={client.gstNumber}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono uppercase"
              />
            </div>
          </div>

          {/* Street */}
          <div>
            <Label
              htmlFor="edit-street"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Street / Building *
            </Label>
            <Input
              id="edit-street"
              name="street"
              required
              defaultValue={client.street}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* City & State */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label
                htmlFor="edit-city"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                City *
              </Label>
              <Input
                id="edit-city"
                name="city"
                required
                defaultValue={client.city}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
            <div>
              <Label
                htmlFor="edit-state"
                className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
              >
                State *
              </Label>
              <Input
                id="edit-state"
                name="state"
                required
                defaultValue={client.state}
                className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
              />
            </div>
          </div>

          {/* Pincode */}
          <div>
            <Label
              htmlFor="edit-pincode"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Pincode *
            </Label>
            <Input
              id="edit-pincode"
              name="pincode"
              required
              maxLength={6}
              defaultValue={client.zipcode}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20 font-mono"
            />
          </div>

          {/* Error message */}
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
              className="h-9"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-9"
            >
              {isPending ? "Saving…" : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
