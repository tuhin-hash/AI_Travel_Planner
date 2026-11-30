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
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "accommodation",
    label: "Accommodation",
    color: "bg-[#FF7A1A]",
    icon: BedDouble,
  },
  {
    key: "food",
    label: "Food & Dining",
    color: "bg-amber-400",
    icon: Utensils,
  },
  {
    key: "transportation",
    label: "Transportation",
    color: "bg-sky-400",
    icon: Car,
  },
  {
    key: "activities",
    label: "Activities",
    color: "bg-emerald-400",
    icon: Ticket,
  },
  {
    key: "shopping",
    label: "Shopping",
    color: "bg-violet-400",
    icon: ShoppingBag,
  },
  {
    key: "miscellaneous",
    label: "Miscellaneous",
    color: "bg-zinc-400",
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
    <section className="card-surface p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#F5F5F5]">
            Estimated Budget Breakdown
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-0.5 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#FF7A1A]" />
            Planning estimates only — not live booking prices.
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${
            overBudget
              ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
          }`}
        >
          {overBudget
            ? `Over by ${formatCurrency(Math.abs(remainingBudget), currency)}`
            : `${utilizationPct}% of budget allocated`}
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4">
          <p className="text-xs text-[#A1A1AA]">Total Budget</p>
          <p className="text-xl font-bold text-[#F5F5F5] mt-1">
            {formatCurrency(totalBudget, currency)}
          </p>
        </div>
        <div className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4">
          <p className="text-xs text-[#A1A1AA]">Estimated Expenses</p>
          <p className="text-xl font-bold text-[#FF7A1A] mt-1">
            {formatCurrency(estimatedTotalCost, currency)}
          </p>
        </div>
        <div className="rounded-xl bg-[#1C1C20] border border-[#29292E] p-4">
          <p className="text-xs text-[#A1A1AA]">Remaining Buffer</p>
          <p
            className={`text-xl font-bold mt-1 ${
              overBudget ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {formatCurrency(remainingBudget, currency)}
          </p>
        </div>
      </div>

      {/* Category Progress Bars */}
      <div className="space-y-3.5">
        {CATEGORIES.map(({ key, label, color, icon: Icon }) => {
          const amount = breakdown[key] ?? 0;
          const pct =
            estimatedTotalCost > 0
              ? Math.round((amount / estimatedTotalCost) * 100)
              : 0;
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#F5F5F5] font-medium">
                  <Icon className="w-4 h-4 text-[#A1A1AA]" />
                  {label}
                </span>
                <span className="text-[#A1A1AA]">
                  <strong className="text-[#F5F5F5] font-semibold">
                    {formatCurrency(amount, currency)}
                  </strong>{" "}
                  <span className="text-xs">({pct}%)</span>
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#1C1C20] overflow-hidden">
                <div
                  className={`h-full rounded-full ${color} transition-all duration-500`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-[#A1A1AA] leading-relaxed pt-2 border-t border-[#29292E]">
        {summary}
      </p>
    </section>
  );
}
