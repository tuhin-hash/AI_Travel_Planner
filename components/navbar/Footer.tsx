import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface mt-20 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-brand flex items-center justify-center">
                <Compass className="w-4 h-4 text-brand-fg" strokeWidth={1.75} />
              </div>
              <span className="font-display text-base font-extrabold text-foreground">
                Voyage<span className="text-brand">AI</span>
              </span>
            </Link>
            <p className="text-sm text-muted max-w-md leading-relaxed">
              Your AI-powered travel companion for realistic day-by-day
              itineraries, transparent budget estimates, and interactive route
              discovery.
            </p>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-foreground mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-brand transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/explore"
                  className="hover:text-brand transition-colors"
                >
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link
                  href="/plan"
                  className="hover:text-brand transition-colors"
                >
                  Plan a Trip
                </Link>
              </li>
              <li>
                <Link
                  href="/my-trips"
                  className="hover:text-brand transition-colors"
                >
                  My Trips
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-foreground mb-3">
              Company
            </h4>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-brand transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@voyageai.app"
                  className="hover:text-brand transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <Link
                  href="/legal#privacy"
                  className="hover:text-brand transition-colors"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/legal#terms"
                  className="hover:text-brand transition-colors"
                >
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
          <p>© {new Date().getFullYear()} VoyageAI. All rights reserved.</p>
          <p>
            AI itineraries &amp; budgets are planning estimates, not confirmed
            bookings.
          </p>
        </div>
      </div>
    </footer>
  );
}
