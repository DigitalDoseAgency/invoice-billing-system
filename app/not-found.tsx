import Link from "next/link";
import { AlertTriangle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-4 font-sans text-center">
      {/* ── Ambient background glows ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-indigo-400/10 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-violet-400/10 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-md w-full">
        {/* Glow ring card */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-primary/20 via-indigo-400/10 to-transparent" />

        <div className="relative rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/60">
          <div className="mb-6 flex flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-indigo-600 shadow-lg shadow-primary/30">
              <AlertTriangle className="size-8 text-white" />
            </div>
            <h1 className="text-7xl font-black tracking-tighter text-zinc-950 mt-2 font-mono">
              404
            </h1>
          </div>

          <h2 className="text-xl font-bold text-zinc-900 mt-2">
            Page Not Found
          </h2>
          <p className="mt-2 text-sm text-zinc-500 max-w-xs mx-auto leading-relaxed">
            The page you&apos;re looking for doesn&apos;t exist or has been moved to another URL.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            <Button
              asChild
              className="w-full h-10 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white font-semibold shadow-md shadow-primary/20 transition-all duration-200"
            >
              <Link href="/">
                <Home className="size-4 mr-2" />
                Go Back Home
              </Link>
            </Button>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-zinc-400">
          © {new Date().getFullYear()} DigitalDose. All rights reserved.
        </p>
      </div>
    </div>
  );
}
