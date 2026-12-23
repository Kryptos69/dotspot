import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      colors: {
        ink: "#0B0D12",
        accent: { DEFAULT: "#2563EB", dark: "#1D4ED8" },
        surface: { light: "#FFFFFF", dark: "#141519" },
      },
      boxShadow: { card: "0 1px 2px rgba(16,24,40,.06), 0 8px 24px -12px rgba(16,24,40,.12)" },
    },
  },
  plugins: [],
};
export default config;
