"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

type AIStatus = "live" | "demo" | "error";
type ConnStatus = "connected" | "demo" | "error";

interface ServiceHealth {
  allLive: boolean;
  services: {
    ai: { status: AIStatus; model: string };
    auth: { status: ConnStatus };
    maps: { status: ConnStatus };
  };
}

function statusPillClasses(status: AIStatus | ConnStatus): string {
  if (status === "live" || status === "connected") {
    return "bg-ai-teal text-brand border-ai-teal-border";
  }
  if (status === "error") {
    return "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800";
  }
  return "bg-ai-orange text-accent border-ai-orange-border";
}

function formatStatusLabel(status: AIStatus | ConnStatus): string {
  return status.toUpperCase();
}

export function ServiceStatusBadge() {
  const [health, setHealth] = useState<ServiceHealth | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (mounted && data?.services) {
          setHealth(data);
        }
      })
      .catch(() => {});

    const handleMapAuthError = () => {
      setHealth((prev) =>
        prev
          ? {
              ...prev,
              allLive: false,
              services: {
                ...prev.services,
                maps: { status: "error" },
              },
            }
          : prev
      );
    };

    window.addEventListener("voyageai:gm_auth_failure", handleMapAuthError);
    return () => {
      mounted = false;
      window.removeEventListener(
        "voyageai:gm_auth_failure",
        handleMapAuthError
      );
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (!health) return null;

  const { ai, auth, maps } = health.services;
  const hasError =
    ai.status === "error" ||
    auth.status === "error" ||
    maps.status === "error";
  const anyLive =
    ai.status === "live" ||
    auth.status === "connected" ||
    maps.status === "connected";

  const summaryLabel = health.allLive
    ? "Live"
    : hasError
    ? "Service Error"
    : anyLive
    ? "Partial Live"
    : "Demo";

  const summaryStyle = health.allLive
    ? "bg-ai-teal border-ai-teal-border text-brand"
    : hasError
    ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
    : "bg-ai-orange border-ai-orange-border text-accent";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Service connection status"
        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-opacity hover:opacity-90 ${summaryStyle}`}
      >
        {health.allLive ? (
          <CheckCircle2 className="w-3 h-3" strokeWidth={1.75} />
        ) : hasError ? (
          <AlertCircle className="w-3 h-3" strokeWidth={1.75} />
        ) : (
          <Sparkles className="w-3 h-3" strokeWidth={1.75} />
        )}
        <span>{summaryLabel}</span>
        <ChevronDown className="w-3 h-3 opacity-75" strokeWidth={1.75} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Integration status details"
          className="absolute right-0 mt-2 w-64 rounded-2xl bg-surface border border-border shadow-xl p-3.5 space-y-2.5 z-50 animate-fade-in"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Service Status
          </p>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground font-medium">
                AI ({ai.model})
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusPillClasses(
                  ai.status
                )}`}
              >
                {formatStatusLabel(ai.status)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground font-medium">
                Auth &amp; Database
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusPillClasses(
                  auth.status
                )}`}
              >
                {formatStatusLabel(auth.status)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground font-medium">
                Google Maps
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusPillClasses(
                  maps.status
                )}`}
              >
                {formatStatusLabel(maps.status)}
              </span>
            </div>
          </div>

          {!health.allLive && (
            <p className="text-[11px] text-muted pt-2 border-t border-border leading-relaxed">
              Add missing keys in <code className="text-foreground">.env.local</code>{" "}
              and restart the server to activate live services.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
