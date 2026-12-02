import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg-primary)",
        surface: "var(--bg-card)",
        "surface-subtle": "var(--bg-subtle)",
        brand: "var(--brand-primary)",
        "brand-hover": "var(--brand-hover)",
        "brand-fg": "var(--brand-fg)",
        accent: "var(--accent-ai)",
        "accent-hover": "var(--accent-hover)",
        "accent-fg": "var(--accent-fg)",
        foreground: "var(--text-main)",
        muted: "var(--text-secondary)",
        border: "var(--border-subtle)",
        "ai-teal": "var(--tint-ai-teal)",
        "ai-teal-border": "var(--tint-ai-teal-border)",
        "ai-orange": "var(--tint-ai-orange)",
        "ai-orange-border": "var(--tint-ai-orange-border)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.35s ease-out forwards",
        "slide-up": "slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
