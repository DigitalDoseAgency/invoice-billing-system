"use client";

import { useActionState, useEffect } from "react";
import { updateAdminAction, type AdminResult } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminStore } from "@/stores/adminStore";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, CheckCircle2, ShieldAlert } from "lucide-react";

export interface AdminData {
  id: string;
  adminname: string;
  email: string;
  phonenumber: string;
}

interface AdminFormProps {
  initialData: AdminData;
}

export function AdminForm({ initialData }: AdminFormProps) {
  const [state, formAction, isPending] = useActionState<
    AdminResult | null,
    FormData
  >(updateAdminAction, null);

  const setAdmin = useAdminStore((s) => s.setAdmin);

  useEffect(() => {
    if (state?.success && state.admin) {
      setAdmin({
        id: state.admin.id,
        adminname: state.admin.adminname,
        email: state.admin.email,
        phonenumber: state.admin.phonenumber,
      });
    }
  }, [state?.success, state?.admin, setAdmin]);

  const d = initialData;
  const inputCls =
    "mt-1 h-9 border-zinc-200 dark:border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary bg-zinc-50/30 dark:bg-zinc-950/20";
  const labelCls = "text-sm font-semibold text-zinc-700 dark:text-zinc-300";

  return (
    <form action={formAction} className="space-y-6">
      <Card className="border-zinc-200/80 dark:border-zinc-800">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <User className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                Admin Profile Settings
              </CardTitle>
              <CardDescription className="text-sm">
                Manage your personal administrator profile details.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Admin Name */}
          <div>
            <Label htmlFor="adminname" className={labelCls}>
              Full Name *
            </Label>
            <Input
              id="adminname"
              name="adminname"
              required
              placeholder="e.g. John Doe"
              defaultValue={d?.adminname ?? ""}
              className={inputCls}
            />
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="admin-email" className={labelCls}>
                Email Address *
              </Label>
              <Input
                id="admin-email"
                name="email"
                type="email"
                required
                placeholder="admin@company.com"
                defaultValue={d?.email ?? ""}
                className={inputCls}
              />
            </div>
            <div>
              <Label htmlFor="admin-phonenumber" className={labelCls}>
                Phone Number
              </Label>
              <Input
                id="admin-phonenumber"
                name="phonenumber"
                type="tel"
                required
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

          {/* New Password */}
          <div>
            <Label htmlFor="admin-password" className={labelCls}>
              Change Password
            </Label>
            <Input
              id="admin-password"
              name="password"
              type="password"
              placeholder="Leave blank to keep current password"
              className={inputCls}
            />
            <p className=" text-zinc-400 dark:text-zinc-500 mt-1">
              Minimum 6 characters recommended if updating.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ── Footer ── */}
      <div className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 px-5 py-4">
        <div>
          {state?.success && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="size-4" />
              Admin profile updated successfully.
            </p>
          )}
          {state?.error && (
            <p className="text-sm text-red-500 flex items-center gap-1.5 font-medium">
              <ShieldAlert className="size-4 text-red-500" />
              {state.error}
            </p>
          )}
        </div>
        <Button
          id="save-admin-btn"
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
