"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction, LoginResult } from "@/actions/auth/login";
import { useAdminStore } from "@/stores/adminStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2, AlertCircle, ShieldCheck } from "lucide-react";

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const router = useRouter();
  const setAdmin = useAdminStore((s) => s.setAdmin);
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] = useActionState<
    LoginResult | null,
    FormData
  >(loginAction, null);

  // ── On success: hydrate Zustand store → redirect ────────────────────────────
  useEffect(() => {
    if (state?.success && state.admin) {
      setAdmin({
        id: state.admin.id,
        adminname: state.admin.adminname,
        email: state.admin.email,
        phonenumber: state.admin.phonenumber,
      });
      // router.refresh() syncs the RSC tree with the new session cookie
      router.refresh();
      router.push("/");
    }
  }, [state?.success, state?.admin, setAdmin, router]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4">
      {/* ── Ambient background glows ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-indigo-400/10 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-violet-400/10 blur-[100px]" />
      </div>

      {/* ── Card ── */}
      <div className="relative z-10 w-full max-w-sm">
        {/* Glow ring */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/20 via-indigo-400/10 to-transparent" />

        <div className="relative rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/60">
          {/* ── Logo / Brand ── */}
          <div className="mb-8 flex flex-col items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-indigo-600 shadow-lg shadow-primary/30">
              <ShieldCheck className="size-6 text-white" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-black tracking-tight text-zinc-900">
                Digital<span className="text-primary">Dose</span>
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Invoice Management System
              </p>
            </div>
          </div>

          {/* ── Heading ── */}
          <div className="mb-6 text-center">
            <h2 className="text-lg font-bold text-zinc-900">Welcome back</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Sign in to your admin account
            </p>
          </div>

          {/* ── Error Banner ── */}
          {state && !state.success && state.error && (
            <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <AlertCircle className="size-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          {/* ── Form ── */}
          <form action={formAction} className="space-y-5">
            {/* Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="login-email"
                className="text-sm font-semibold text-zinc-700"
              >
                Email address
              </Label>
              <Input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                disabled={isPending}
                placeholder="admin@digitaldose.co"
                className="h-10 border-zinc-200 bg-zinc-50 text-zinc-900 placeholder:text-zinc-400 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/60"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="login-password"
                className="text-sm font-semibold text-zinc-700"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  disabled={isPending}
                  placeholder="••••••••"
                  className="h-10 border-zinc-200 bg-zinc-50 pr-10 text-zinc-900 placeholder:text-zinc-400 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/60"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button
              id="login-submit"
              type="submit"
              disabled={isPending}
              className="w-full h-10 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white font-semibold shadow-md shadow-primary/20 transition-all duration-200"
            >
              {isPending ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin" />
                  Signing in…
                </span>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* ── Footer ── */}
          <p className="mt-6 text-center text-sm text-zinc-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/register"
              className="font-medium text-primary hover:text-primary/80 hover:underline transition-colors"
            >
              Request access
            </Link>
          </p>
        </div>

        {/* ── Bottom branding ── */}
        <p className="mt-6 text-center text-[11px] text-zinc-400">
          © {new Date().getFullYear()} DigitalDose. All rights reserved.
        </p>
      </div>
    </div>
  );
}
