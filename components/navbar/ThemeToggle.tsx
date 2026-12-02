"use client";

import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { ThemePreference, useTheme } from "@/components/ui/ThemeProvider";

const OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function ThemeToggle({ showLabels = false }: { showLabels?: boolean }) {
  const { theme, setTheme, mounted } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Theme preference"
      className="inline-flex items-center gap-0.5 p-1 rounded-full bg-surface-subtle border border-border transition-colors"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const selected = mounted ? theme === value : value === "light";
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => setTheme(value)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
              showLabels ? "px-3 py-1.5" : "p-1.5"
            } ${
              selected
                ? "bg-surface text-brand shadow-sm border border-border"
                : "text-muted hover:text-foreground border border-transparent"
            }`}
          >
            <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
            {showLabels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
