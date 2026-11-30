"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Compass, Loader2, AlertCircle, Info } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      setError(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, or continue using Demo Mode."
      );
      return;
    }

    if (!email.trim() || password.length < 6) {
      setError("Please enter a valid email and password (at least 6 characters).");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase client unavailable.");

      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        throw new Error(authError.message);
      }

      showToast({
        title: "Welcome back!",
        description: "You are now signed in to VoyageAI.",
        type: "success",
      });

      const nextPath = searchParams.get("next") || "/my-trips";
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 animate-fade-in">
      <div className="card-surface p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#FF7A1A] flex items-center justify-center">
            <Compass className="w-6 h-6 text-[#0B0B0D]" />
          </div>
          <h1 className="text-2xl font-bold text-[#F5F5F5]">
            Sign in to VoyageAI
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Access your saved itineraries and trip budgets.
          </p>
        </div>

        {!configured && (
          <div className="rounded-xl bg-[#FF7A1A]/10 border border-[#FF7A1A]/30 p-3.5 flex items-start gap-2.5 text-xs text-[#FF914D]">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supabase Not Configured (Demo Mode)</p>
              <p className="text-[#A1A1AA] mt-0.5">
                You can plan and save trips locally in Demo Mode without signing
                in, or configure Supabase env vars for full authentication.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 flex items-start gap-2.5 text-xs text-rose-300"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#1C1C20] border border-[#29292E] focus:border-[#FF7A1A] focus:outline-none px-4 py-2.5 text-sm text-[#F5F5F5]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#1C1C20] border border-[#29292E] focus:border-[#FF7A1A] focus:outline-none px-4 py-2.5 text-sm text-[#F5F5F5]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[#A1A1AA]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-[#FF7A1A] hover:text-[#FF914D] font-medium"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16">
          <div className="h-96 rounded-2xl bg-[#151518] border border-[#29292E] animate-pulse" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
