"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Menu, X, LogOut, User as UserIcon, Sparkles } from "lucide-react";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { ThemeToggle } from "@/components/navbar/ThemeToggle";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/plan", label: "Plan Trip" },
  { href: "/my-trips", label: "My Trips" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aiMode, setAiMode] = useState<"live" | "demo" | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (mounted && data?.mode) {
          setAiMode(data.mode);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    showToast({
      title: "Signed out",
      description: "You have been logged out of VoyageAI.",
      type: "info",
    });
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/90 backdrop-blur-md transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-xl bg-brand flex items-center justify-center shadow-sm group-hover:bg-brand-hover transition-colors">
            <Compass className="w-5 h-5 text-brand-fg" strokeWidth={1.75} />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
            Voyage<span className="text-brand">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? "text-brand bg-ai-teal font-semibold"
                    : "text-muted hover:text-foreground hover:bg-surface-subtle"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Theme Switcher + Auth & CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />

          {user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-subtle border border-border text-xs text-muted">
                <UserIcon className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
                <span className="max-w-[140px] truncate">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface-subtle transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
                Sign Out
              </button>
              <Link
                href="/plan"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                Plan Trip
              </Link>
            </>
          ) : (
            <>
              {aiMode === "live" ? (
                <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-ai-teal border border-ai-teal-border text-brand">
                  <Sparkles className="w-3 h-3" strokeWidth={1.75} />
                  Live AI
                </span>
              ) : aiMode === "demo" ? (
                <span className="hidden lg:inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-ai-orange border border-ai-orange-border text-accent">
                  <Sparkles className="w-3 h-3" strokeWidth={1.75} />
                  Demo
                </span>
              ) : null}
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-full text-sm font-medium text-muted hover:text-foreground hover:bg-surface-subtle transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/plan"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls (Compact Theme Toggle + Hamburger) */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="p-2 rounded-xl text-muted hover:text-foreground hover:bg-surface-subtle transition-colors"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.75} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface px-4 py-4 space-y-1.5 animate-fade-in">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-ai-teal text-brand font-semibold"
                    : "text-muted hover:bg-surface-subtle hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-2 border-t border-border flex items-center justify-between px-1">
            <span className="text-xs font-medium text-muted">Appearance</span>
            <ThemeToggle showLabels />
          </div>

          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-4 py-1.5 text-xs text-muted truncate">
                  Signed in as {user.email}
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-foreground bg-surface-subtle border border-border"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/plan"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-2.5 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
