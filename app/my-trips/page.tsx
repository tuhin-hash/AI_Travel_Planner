"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Trash2,
  Calendar,
  Users,
  Wallet,
  ArrowUpRight,
  Compass,
  Lock,
} from "lucide-react";
import { SavedTrip } from "@/types/trip";
import { deleteSavedTrip, listSavedTrips } from "@/lib/supabase/trips";
import { useAuth } from "@/components/ui/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatCurrency } from "@/lib/utils/format";
import { getDestinationImage } from "@/lib/utils/destinations";
import { Modal } from "@/components/ui/Modal";

export default function MyTripsPage() {
  const { user, loading: authLoading, isConfigured } = useAuth();
  const { showToast } = useToast();

  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [storageMode, setStorageMode] = useState<"supabase" | "demo-local">(
    isConfigured ? "supabase" : "demo-local"
  );
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [destinationFilter, setDestinationFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  const [deleteTarget, setDeleteTarget] = useState<SavedTrip | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    let mounted = true;

    async function fetchTrips() {
      setLoading(true);
      try {
        const res = await listSavedTrips();
        if (mounted) {
          setTrips(res.trips);
          setStorageMode(res.mode);
        }
      } catch (err) {
        if (mounted) {
          showToast({
            title: "Could not load trips",
            description:
              err instanceof Error ? err.message : "Error fetching trips.",
            type: "error",
          });
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchTrips();
    return () => {
      mounted = false;
    };
  }, [authLoading, user, showToast]);

  const destinationOptions = useMemo(() => {
    const unique = Array.from(new Set(trips.map((t) => t.destination)));
    return unique.sort();
  }, [trips]);

  const filteredTrips = useMemo(() => {
    const filtered = trips.filter((t) => {
      const matchesSearch =
        !searchQuery.trim() ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.destination.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDest =
        destinationFilter === "all" || t.destination === destinationFilter;

      return matchesSearch && matchesDest;
    });

    return filtered.sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
    });
  }, [trips, searchQuery, destinationFilter, sortOrder]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSavedTrip(deleteTarget.id);
      setTrips((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      showToast({
        title: "Trip deleted",
        description: `"${deleteTarget.title}" has been removed.`,
        type: "info",
      });
      setDeleteTarget(null);
    } catch (err) {
      showToast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Error",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (isConfigured && !authLoading && !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center space-y-5 animate-fade-in">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-ai-teal border border-ai-teal-border flex items-center justify-center">
          <Lock className="w-6 h-6 text-brand" strokeWidth={1.75} />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-foreground">
          Sign in to view your saved trips
        </h1>
        <p className="text-sm text-muted">
          Your saved itineraries are protected with Supabase Row Level Security.
          Sign in to access, edit, or delete your trips.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href="/login?next=/my-trips"
            className="px-6 py-2.5 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="px-6 py-2.5 rounded-full text-sm font-medium bg-surface border border-border text-foreground"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            Travel Dashboard
          </p>
          <h1 className="font-display text-3xl font-extrabold text-foreground tracking-tight">
            My Saved Trips
          </h1>
          <p className="text-sm text-muted">
            {storageMode === "demo-local"
              ? "Demo Mode: Trips are stored locally in this browser. Add Supabase credentials for cloud sync."
              : "Manage your saved AI-generated itineraries."}
          </p>
        </div>

        <Link
          href="/plan"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} />
          New Trip
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="card-surface p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-2 relative">
          <Search
            className="w-4 h-4 text-muted absolute left-3.5 top-3"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved trips..."
            className="w-full rounded-full bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none pl-10 pr-4 py-2 text-sm text-foreground"
          />
        </div>

        <select
          value={destinationFilter}
          onChange={(e) => setDestinationFilter(e.target.value)}
          aria-label="Filter by destination"
          className="rounded-full bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none px-4 py-2 text-sm text-foreground"
        >
          <option value="all">All Destinations</option>
          {destinationOptions.map((dest) => (
            <option key={dest} value={dest}>
              {dest}
            </option>
          ))}
        </select>

        <select
          value={sortOrder}
          onChange={(e) =>
            setSortOrder(e.target.value as "newest" | "oldest")
          }
          aria-label="Sort trips"
          className="rounded-full bg-surface-subtle border border-border focus:border-brand focus:bg-surface focus:outline-none px-4 py-2 text-sm text-foreground"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {/* Loading / Grid / Empty State */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-surface border border-border animate-pulse"
            />
          ))}
        </div>
      ) : filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => (
            <div
              key={trip.id}
              className="card-surface-hover overflow-hidden flex flex-col"
            >
              <div className="relative h-44 w-full bg-surface-subtle">
                <Image
                  src={getDestinationImage(trip.destination)}
                  alt={trip.destination}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
                    {trip.destination}
                  </span>
                  <span className="text-[11px] font-medium text-foreground bg-surface/90 px-2.5 py-0.5 rounded-full backdrop-blur-sm border border-border/60">
                    {new Date(trip.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <h3 className="font-display text-lg font-bold text-foreground line-clamp-2">
                    {trip.title}
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1 bg-surface-subtle px-2.5 py-1 rounded-full border border-border font-medium">
                      <Calendar className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                      {trip.duration} days
                    </span>
                    <span className="inline-flex items-center gap-1 bg-surface-subtle px-2.5 py-1 rounded-full border border-border font-medium">
                      <Users className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                      {trip.travelers}
                    </span>
                    <span className="inline-flex items-center gap-1 bg-surface-subtle px-2.5 py-1 rounded-full border border-border font-medium">
                      <Wallet className="w-3.5 h-3.5 text-brand" strokeWidth={1.5} />
                      {formatCurrency(Number(trip.budget), trip.currency)}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                  <Link
                    href={`/trip/${trip.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-brand hover:bg-brand-hover text-brand-fg transition-colors"
                  >
                    Open Trip
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(trip)}
                    aria-label={`Delete ${trip.title}`}
                    className="p-2 rounded-full text-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-border transition-colors"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card-surface p-14 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-ai-teal border border-ai-teal-border flex items-center justify-center">
            <Compass className="w-6 h-6 text-brand" strokeWidth={1.75} />
          </div>
          <h2 className="font-display text-lg font-bold text-foreground">
            {trips.length === 0 ? "No saved trips yet" : "No matching trips"}
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            {trips.length === 0
              ? "Generate your first AI travel itinerary and save it here for quick access."
              : "Try clearing your search or destination filter."}
          </p>
          <Link
            href="/plan"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-brand hover:bg-brand-hover text-brand-fg"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} />
            Create Your First Trip
          </Link>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        title="Delete Saved Trip?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : undefined
        }
        confirmLabel="Delete Trip"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
