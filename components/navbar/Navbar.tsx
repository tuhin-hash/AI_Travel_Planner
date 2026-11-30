"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Menu, X, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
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
    <header className="sticky top-0 z-40 w-full border-b border-[#29292E] bg-[#0B0B0D]/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-xl bg-[#FF7A1A] flex items-center justify-center shadow-lg shadow-[#FF7A1A]/20 group-hover:bg-[#FF914D] transition-colors">
            <Compass className="w-5 h-5 text-[#0B0B0D]" strokeWidth={2.3} />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#F5F5F5]">
            Voyage<span className="text-[#FF7A1A]">AI</span>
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
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "text-[#F5F5F5] bg-[#1C1C20]"
                    : "text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#151518]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth & CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151518] border border-[#29292E] text-xs text-[#A1A1AA]">
                <UserIcon className="w-3.5 h-3.5 text-[#FF7A1A]" />
                <span className="max-w-[140px] truncate">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#151518] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
              <Link
                href="/plan"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors"
              >
                Plan Trip
              </Link>
            </>
          ) : (
            <>
              {!isConfigured && (
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#1C1C20] border border-[#29292E] text-[#A1A1AA]">
                  Demo Mode
                </span>
              )}
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-[#F5F5F5] transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/plan"
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D] transition-colors"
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
          className="md:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-[#F5F5F5] hover:bg-[#151518]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#29292E] bg-[#0B0B0D] px-4 py-4 space-y-2 animate-fade-in">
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
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-[#1C1C20] text-[#F5F5F5]"
                    : "text-[#A1A1AA] hover:bg-[#151518] hover:text-[#F5F5F5]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#29292E] flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3.5 py-2 text-xs text-[#A1A1AA] truncate">
                  Signed in as {user.email}
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-400 hover:bg-[#151518]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="block px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#F5F5F5] bg-[#151518]"
              >
                Sign In
              </Link>
            )}
            <Link
              href="/plan"
              onClick={() => setMobileOpen(false)}
              className="block text-center px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#FF7A1A] hover:bg-[#FF914D] text-[#0B0B0D]"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
