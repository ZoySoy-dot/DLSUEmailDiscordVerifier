import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // DLSU brand green
        dlsu: {
          DEFAULT: "#006F51",
          dark: "#00563E",
          light: "#00A97F",
          glow: "#0BC28A",
        },
        surface: {
          base: "#0A0E0C",
          raised: "#0F1613",
          border: "rgba(255,255,255,0.08)",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        serif: [
          "var(--font-serif)",
          "ui-serif",
          "Georgia",
          "Cambria",
          "serif",
        ],
      },
      boxShadow: {
        card: "0 30px 80px -30px rgba(0, 111, 81, 0.45), 0 0 0 1px rgba(255,255,255,0.03) inset",
      },
    },
  },
  plugins: [],
};

export default config;
