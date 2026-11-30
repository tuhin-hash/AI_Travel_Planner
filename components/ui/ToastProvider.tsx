"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Sparkles, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto bg-[#FFFFFF] rounded-2xl p-3.5 shadow-lg shadow-slate-900/10 flex items-start gap-3 animate-slide-up border border-[#E2E8F0]"
          >
            {t.type === "success" && (
              <CheckCircle2
                className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
            )}
            {t.type === "error" && (
              <AlertCircle
                className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
            )}
            {t.type === "info" && (
              <Sparkles
                className="w-5 h-5 text-[#F97316] shrink-0 mt-0.5"
                strokeWidth={1.75}
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#0F172A]">{t.title}</p>
              {t.description && (
                <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="text-[#64748B] hover:text-[#0F172A] transition-colors p-0.5 rounded-lg"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
