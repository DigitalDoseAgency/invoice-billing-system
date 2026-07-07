"use client";

import { useActionState, useEffect } from "react";
import {
  createServiceAction,
  type ServiceResult,
} from "@/actions/service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddServiceDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

/** Add Service dialog — uses useActionState with createServiceAction */
export function AddServiceDialog({ open, onOpenChange }: AddServiceDialogProps) {
  const [state, formAction, isPending] = useActionState<ServiceResult | null, FormData>(
    createServiceAction,
    null,
  );

  useEffect(() => {
    if (state?.success) onOpenChange(false);
  }, [state?.success, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Add Service
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
            Fill in the details to create a new billable service.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4 my-2">
          {/* Name */}
          <div>
            <Label
              htmlFor="add-name"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Name *
            </Label>
            <Input
              id="add-name"
              name="name"
              required
              placeholder="e.g. Web Design"
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Description */}
          <div>
            <Label
              htmlFor="add-description"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Description
            </Label>
            <Input
              id="add-description"
              name="description"
              placeholder="Short description of the service"
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Status */}
          <div>
            <Label
              htmlFor="add-status"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Status
            </Label>
            <select
              id="add-status"
              name="status"
              defaultValue="Active"
              className="mt-1 flex h-9 w-full rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-950/20 px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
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
              className="h-9"
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              id="add-service-submit-btn"
              type="submit"
              disabled={isPending}
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-9"
            >
              {isPending ? "Adding…" : "Add Service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
