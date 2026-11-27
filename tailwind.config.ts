import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        "paper-deep": "rgb(var(--paper-deep-rgb) / <alpha-value>)",
        gold: "rgb(var(--gold-rgb) / <alpha-value>)",
        "gold-light": "rgb(var(--gold-light-rgb) / <alpha-value>)",
        rose: "rgb(var(--rose-rgb) / <alpha-value>)",
        "rose-soft": "rgb(var(--rose-soft-rgb) / <alpha-value>)",
        night: "rgb(var(--night-rgb) / <alpha-value>)",
        "night-soft": "rgb(var(--night-soft-rgb) / <alpha-value>)",
        dusk: "rgb(var(--dusk-rgb) / <alpha-value>)",
        earth: "rgb(var(--earth-rgb) / <alpha-value>)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        lavender: "rgb(var(--lavender-rgb) / <alpha-value>)",
        mint: "rgb(var(--mint-rgb) / <alpha-value>)",
      },
      fontFamily: {
        title: ["var(--font-title)"],
        poem: ["var(--font-poem)"],
        body: ["var(--font-body)"],
        ui: ["var(--font-ui)"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(232,192,122,.35), 0 10px 40px -10px rgba(196,146,58,.55)",
        "inner-soft": "inset 0 1px 0 rgba(255,255,255,.35), inset 0 -8px 24px rgba(140,59,79,.08)",
      },
      transitionTimingFunction: {
        soft: "cubic-bezier(.22,.61,.36,1)",
      },
      screens: {
        xs: "420px",
      },
    },
  },
  plugins: [],
};

export default config;
