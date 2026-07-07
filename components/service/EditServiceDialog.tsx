"use client";

import { useActionState, useEffect } from "react";
import {
  updateServiceAction,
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
import type { ServiceRow } from "@/components/service/ServicesView";

interface EditServiceDialogProps {
  service: ServiceRow | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

/** Edit Service dialog — uses useActionState with updateServiceAction bound to id */
export function EditServiceDialog({ service, open, onOpenChange }: EditServiceDialogProps) {
  const boundAction = service
    ? updateServiceAction.bind(null, service.id)
    : updateServiceAction.bind(null, "");

  const [state, formAction, isPending] = useActionState<ServiceResult | null, FormData>(
    boundAction,
    null,
  );

  useEffect(() => {
    if (state?.success) onOpenChange(false);
  }, [state?.success, onOpenChange]);

  if (!service) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 rounded-xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Edit Service
          </DialogTitle>
          <DialogDescription className="text-sm text-zinc-500 dark:text-zinc-400">
            Update the service name, status or description.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4 my-2">
          {/* Name */}
          <div>
            <Label
              htmlFor="edit-name"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Name *
            </Label>
            <Input
              id="edit-name"
              name="name"
              required
              defaultValue={service.name}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Description */}
          <div>
            <Label
              htmlFor="edit-description"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Description
            </Label>
            <Input
              id="edit-description"
              name="description"
              defaultValue={service.description}
              className="mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20"
            />
          </div>

          {/* Status */}
          <div>
            <Label
              htmlFor="edit-status"
              className="text-sm font-semibold text-zinc-700 dark:text-zinc-300"
            >
              Status
            </Label>
            <select
              id="edit-status"
              name="status"
              defaultValue={service.status}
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
              id="edit-service-submit-btn"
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
