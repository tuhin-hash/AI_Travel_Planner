"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Menu, X, LogOut, User as UserIcon, Sparkles } from "lucide-react";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/plan", label: "Plan Trip" },
  { href: "/my-trips", label: "My Trips" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isConfigured, signOut } = useAuth();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <header className="sticky top-0 z-40 w-full border-b border-[#E2E8F0] bg-[#FFFFFF]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center shadow-sm group-hover:bg-[#115E59] transition-colors">
            <Compass className="w-5 h-5 text-white" strokeWidth={1.75} />
          </div>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0F172A]">
            Voyage<span className="text-[#0F766E]">AI</span>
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
                    ? "text-[#0F766E] bg-[#F0FDFA] font-semibold"
                    : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100/80"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth & CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#64748B]">
                <UserIcon
                  className="w-3.5 h-3.5 text-[#0F766E]"
                  strokeWidth={1.75}
                />
                <span className="max-w-[140px] truncate">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.5} />
                Sign Out
              </button>
              <Link
                href="/plan"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} />
                Plan Trip
              </Link>
            </>
          ) : (
            <>
              {!isConfigured && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C]">
                  <Sparkles className="w-3 h-3" strokeWidth={1.75} />
                  Demo Mode
                </span>
              )}
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-full text-sm font-medium text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/plan"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100 transition-colors"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" strokeWidth={1.75} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-4 space-y-1.5 animate-fade-in">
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
                    ? "bg-[#F0FDFA] text-[#0F766E] font-semibold"
                    : "text-[#64748B] hover:bg-slate-50 hover:text-[#0F172A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 mt-2 border-t border-[#E2E8F0] flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-4 py-1.5 text-xs text-[#64748B] truncate">
                  Signed in as {user.email}
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/plan"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-2.5 rounded-full text-sm font-semibold bg-[#0F766E] hover:bg-[#115E59] text-white"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
