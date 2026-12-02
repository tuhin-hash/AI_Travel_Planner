"use client";

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, CheckCircle2, AlertCircle, ChevronDown } from "lucide-react";

type AIStatus = "live" | "demo" | "error";
type ConnStatus = "connected" | "demo" | "error";

interface ServiceHealth {
  allLive: boolean;
  services: {
    ai: {
      status: AIStatus;
      provider: "ollama" | "openai" | "demo";
      model: string;
      label?: string;
      hint?: string;
    };
    auth: { status: ConnStatus };
    maps: { status: ConnStatus; provider?: string };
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

    return () => {
      mounted = false;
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
    ? "All Live"
    : hasError
    ? ai.label || "Service Issue"
    : anyLive
    ? "Partial Live"
    : "Demo";

  const summaryStyle = health.allLive
    ? "bg-ai-teal border-ai-teal-border text-brand"
    : hasError
    ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300"
    : "bg-ai-orange border-ai-orange-border text-accent";

  const aiProviderTitle =
    ai.provider === "ollama"
      ? `Ollama (${ai.model})`
      : ai.provider === "openai"
      ? `OpenAI (${ai.model})`
      : "Demo AI";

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
          className="absolute right-0 mt-2 w-72 rounded-2xl bg-surface border border-border shadow-xl p-3.5 space-y-2.5 z-50 animate-fade-in"
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
            Service Status
          </p>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground font-medium truncate">
                {aiProviderTitle}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusPillClasses(
                  ai.status
                )}`}
              >
                {(ai.label || ai.status).toUpperCase()}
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
                {auth.status.toUpperCase()}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-foreground font-medium">
                Maps (OSM / OSRM)
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusPillClasses(
                  maps.status
                )}`}
              >
                {maps.status.toUpperCase()}
              </span>
            </div>
          </div>

          {ai.hint && (
            <div className="rounded-xl bg-surface-subtle border border-border p-2.5 text-[11px] text-muted leading-relaxed">
              <strong className="text-foreground">AI Setup:</strong> {ai.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
