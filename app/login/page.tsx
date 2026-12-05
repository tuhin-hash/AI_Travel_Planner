"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Compass, Loader2, AlertCircle, Sparkles } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, signOut } = useAuth();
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

      const rawNext = searchParams.get("next") || "/my-trips";
      const nextPath =
        rawNext.startsWith("/") && !rawNext.startsWith("//")
          ? rawNext
          : "/my-trips";
      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 animate-fade-in">
        <div className="card-surface p-8 space-y-6 text-center">
          <div className="w-11 h-11 mx-auto rounded-xl bg-brand flex items-center justify-center">
            <Compass className="w-6 h-6 text-brand-fg" strokeWidth={1.75} />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-extrabold text-foreground">
              Already signed in
            </h1>
            <p className="text-sm text-muted">
              You are signed in as{" "}
              <span className="font-medium text-foreground">{user.email}</span>.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/my-trips"
              className="flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-brand-fg font-semibold text-sm transition-colors"
            >
              Go to My Trips
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.refresh();
              }}
              className="flex-1 inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-border bg-surface-subtle hover:bg-surface text-foreground font-semibold text-sm transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 animate-fade-in">
      <div className="card-surface p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-xl bg-brand flex items-center justify-center">
            <Compass className="w-6 h-6 text-brand-fg" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            Sign in to VoyageAI
          </h1>
          <p className="text-sm text-muted">
            Access your saved itineraries and trip budgets.
          </p>
        </div>

        {!configured && (
          <div className="ai-surface-orange rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-accent">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="font-bold">Supabase Not Configured (Demo Mode)</p>
              <p className="text-muted mt-0.5">
                You can plan and save trips locally in Demo Mode without signing
                in, or configure Supabase env vars for full authentication.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-muted mb-1.5"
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
              className="w-full rounded-xl bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none px-4 py-2.5 text-sm text-foreground"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-semibold text-muted mb-1.5"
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
              className="w-full rounded-xl bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none px-4 py-2.5 text-sm text-foreground"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors disabled:opacity-60"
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

        <p className="text-center text-xs text-muted">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="text-brand hover:text-brand-hover font-semibold"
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
          <div className="h-96 rounded-2xl bg-surface border border-border animate-pulse" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
