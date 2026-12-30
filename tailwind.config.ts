import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument)", "Georgia", "serif"],
        geist: ["var(--font-geist)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // Rust Quest — monochromatic developer palette (spec §2)
        rq: {
          bg: "#101010",
          surface: "#151515",
          elevated: "#1B1B1B",
          hover: "#202020",
          border: "#292929",
          text: "#F2F2F2",
          secondary: "#969696",
          muted: "#666666",
          accent: "#9B87F5",
          accentDim: "#9B87F533",
          ok: "#7BC98A",
          err: "#E06C75",
          warn: "#D19A66",
        },
        // Rust Quest landing — warm paper system after Zo (bone / graphite)
        paper: {
          bg: "#FAF7F1",
          bone: "#EFE9DF",
          sand: "#E4DDCF",
          ink: "#232221",
          graphite: "#625D58",
          line: "#E3DED2",
        },
        ink: "#07090B",
        // Strict black / white / gray theme. Accent = ink on light surfaces, paper on dark.
        accent: { DEFAULT: "#111111", bright: "#FFFFFF", dark: "#000000" },
        mint: "#FFFFFF",
        surface: { light: "#FFFFFF", dark: "#141519" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.06), 0 8px 24px -12px rgba(16,24,40,.12)",
        glow: "0 0 0 1px rgba(255,255,255,.25), 0 12px 40px -12px rgba(0,0,0,.55)",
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
