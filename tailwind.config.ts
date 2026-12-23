import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
      },
      colors: {
        ink: "#07090B",
        // Emerald-mint accent inspired by the reference video: readable on light, vivid on black.
        accent: { DEFAULT: "#00A86B", bright: "#00E38D", dark: "#04794B" },
        mint: "#00E38D",
        surface: { light: "#FFFFFF", dark: "#141519" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.06), 0 8px 24px -12px rgba(16,24,40,.12)",
        glow: "0 0 0 1px rgba(0,227,141,.35), 0 12px 40px -8px rgba(0,227,141,.45)",
      },
      animation: {
        marquee: "marquee 32s linear infinite",
        "pulse-dot": "pulseDot 2s ease-in-out infinite",
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        pulseDot: { "0%,100%": { opacity: "1", transform: "scale(1)" }, "50%": { opacity: ".45", transform: "scale(.75)" } },
      },
    },
  },
  plugins: [],
};
export default config;
