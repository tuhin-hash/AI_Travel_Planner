"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Loader2, AlertCircle, Sparkles } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

export default function SignupPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!configured) {
      setError(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) throw new Error("Supabase client unavailable.");

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (signUpError) {
        throw new Error(signUpError.message);
      }

      if (data.session) {
        showToast({
          title: "Account created!",
          description: "Welcome to VoyageAI.",
          type: "success",
        });
        router.push("/my-trips");
      } else {
        showToast({
          title: "Check your email",
          description: "Confirm your email address to complete registration.",
          type: "info",
        });
        router.push("/login");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16 animate-fade-in">
      <div className="card-surface p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-xl bg-[#0F766E] flex items-center justify-center">
            <Compass className="w-6 h-6 text-white" strokeWidth={1.75} />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
            Create your VoyageAI account
          </h1>
          <p className="text-sm text-[#64748B]">
            Save AI-generated itineraries and access them anywhere.
          </p>
        </div>

        {!configured && (
          <div className="ai-surface-orange rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#EA580C]">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5 text-[#F97316]" strokeWidth={1.75} />
            <div>
              <p className="font-bold">Supabase Not Configured (Demo Mode)</p>
              <p className="text-[#64748B] mt-0.5">
                Demo Mode lets you plan and save trips locally without an
                account. Configure Supabase env vars to enable registration.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-700"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Password (min. 8 characters)
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-semibold text-[#64748B] mb-1.5"
            >
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] focus:border-[#0F766E] focus:bg-white focus:outline-none px-4 py-2.5 text-sm text-[#0F172A]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        <p className="text-center text-xs text-[#64748B]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[#0F766E] hover:text-[#115E59] font-semibold"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
