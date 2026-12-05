import React from "react";
import {
  BedDouble,
  Utensils,
  Car,
  Ticket,
  ShoppingBag,
  Sparkles,
  Info,
} from "lucide-react";
import { BudgetCategoryBreakdown, Currency } from "@/types/trip";
import { formatCurrency } from "@/lib/utils/format";

interface BudgetBreakdownProps {
  totalBudget: number;
  estimatedTotalCost: number;
  remainingBudget: number;
  currency: Currency;
  breakdown: BudgetCategoryBreakdown;
  summary: string;
}

const CATEGORIES: Array<{
  key: keyof BudgetCategoryBreakdown;
  label: string;
  color: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  {
    key: "accommodation",
    label: "Accommodation",
    color: "bg-brand",
    icon: BedDouble,
  },
  {
    key: "food",
    label: "Food & Dining",
    color: "bg-accent",
    icon: Utensils,
  },
  {
    key: "transportation",
    label: "Transportation",
    color: "bg-sky-500",
    icon: Car,
  },
  {
    key: "activities",
    label: "Activities",
    color: "bg-emerald-500",
    icon: Ticket,
  },
  {
    key: "shopping",
    label: "Shopping",
    color: "bg-violet-500",
    icon: ShoppingBag,
  },
  {
    key: "miscellaneous",
    label: "Miscellaneous",
    color: "bg-slate-400",
    icon: Sparkles,
  },
];

export function BudgetBreakdown({
  totalBudget,
  estimatedTotalCost,
  remainingBudget,
  currency,
  breakdown,
  summary,
}: BudgetBreakdownProps) {
  const overBudget = remainingBudget < 0;
  const utilizationPct =
    totalBudget > 0
      ? Math.min(100, Math.round((estimatedTotalCost / totalBudget) * 100))
      : 0;

  return (
    <section className="card-surface p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Estimated Budget Breakdown
          </h2>
          <p className="text-xs text-muted mt-0.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-brand" strokeWidth={1.75} />
            AI planning estimates only — not live booking prices.
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border self-start sm:self-auto whitespace-nowrap shrink-0 ${
            overBudget
              ? "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
              : "bg-ai-teal text-brand border-ai-teal-border"
          }`}
        >
          {overBudget
            ? `Over by ${formatCurrency(Math.abs(remainingBudget), currency)}`
            : `${utilizationPct}% of budget allocated`}
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-surface-subtle border border-border p-3.5">
          <p className="text-xs text-muted font-medium">Total Budget</p>
          <p className="font-display text-lg font-extrabold text-foreground mt-0.5">
            {formatCurrency(totalBudget, currency)}
          </p>
        </div>
        <div className="ai-surface-orange rounded-xl p-3.5">
          <p className="text-xs text-accent font-medium">Estimated Spend</p>
          <p className="font-display text-lg font-extrabold text-accent mt-0.5">
            {formatCurrency(estimatedTotalCost, currency)}
          </p>
        </div>
        <div
          className={`rounded-xl border p-3.5 ${
            overBudget
              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800"
              : "ai-surface-teal"
          }`}
        >
          <p
            className={`text-xs font-medium ${
              overBudget ? "text-rose-700 dark:text-rose-300" : "text-brand"
            }`}
          >
            Remaining Buffer
          </p>
          <p
            className={`font-display text-lg font-extrabold mt-0.5 ${
              overBudget ? "text-rose-700 dark:text-rose-300" : "text-brand"
            }`}
          >
            {formatCurrency(remainingBudget, currency)}
          </p>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="space-y-3">
        {CATEGORIES.map(({ key, label, color, icon: Icon }) => {
          const amount = breakdown[key] ?? 0;
          const pct =
            estimatedTotalCost > 0
              ? Math.round((amount / estimatedTotalCost) * 100)
              : 0;
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-foreground font-medium">
                  <Icon className="w-4 h-4 text-muted" strokeWidth={1.5} />
                  {label}
                </span>
                <span className="text-muted">
                  <strong className="text-foreground font-semibold">
                    {formatCurrency(amount, currency)}
                  </strong>{" "}
                  <span className="text-xs">({pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-subtle overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-500`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted leading-relaxed pt-3 border-t border-border">
        {summary}
      </p>
    </section>
  );
}
