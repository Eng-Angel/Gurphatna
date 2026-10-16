import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        gold: "var(--gold)",
        rose: "var(--rose)",
        night: "var(--night)",
        dusk: "var(--dusk)",
        earth: "var(--earth)",
      },
      fontFamily: {
        title: ["var(--font-title)"],
        poem: ["var(--font-poem)"],
        body: ["var(--font-body)"],
        ui: ["var(--font-ui)"],
      },
    },
  },
  plugins: [],
};

export default config;
