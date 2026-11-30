import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#29292E] bg-[#0B0B0D] mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FF7A1A] flex items-center justify-center">
                <Compass className="w-4 h-4 text-[#0B0B0D]" strokeWidth={2.3} />
              </div>
              <span className="text-base font-bold text-[#F5F5F5]">
                Voyage<span className="text-[#FF7A1A]">AI</span>
              </span>
            </Link>
            <p className="text-sm text-[#A1A1AA] max-w-md leading-relaxed">
              Your AI-powered travel companion for realistic day-by-day
              itineraries, transparent budget estimates, and interactive route
              discovery.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5] mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li>
                <Link href="/" className="hover:text-[#FF7A1A] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/explore"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link
                  href="/plan"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  Plan a Trip
                </Link>
              </li>
              <li>
                <Link
                  href="/my-trips"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  My Trips
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#F5F5F5] mb-3">
              Company
            </h4>
            <ul className="space-y-2 text-sm text-[#A1A1AA]">
              <li>
                <Link
                  href="/#how-it-works"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <a
                  href="mailto:hello@voyageai.app"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <Link
                  href="/legal#privacy"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  Privacy
                </Link>
              </li>
              <li>
                <Link
                  href="/legal#terms"
                  className="hover:text-[#FF7A1A] transition-colors"
                >
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#29292E] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#A1A1AA]">
          <p>© {new Date().getFullYear()} VoyageAI. All rights reserved.</p>
          <p>
            AI itineraries & budgets are planning estimates. Verify live
            pricing and hours before booking.
          </p>
        </div>
      </div>
    </footer>
  );
}
