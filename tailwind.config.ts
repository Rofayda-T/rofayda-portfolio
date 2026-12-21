import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        space: { 950: "#03060f", 900: "#070c1f", 800: "#0d1530", 700: "#16214a" },
        neon: "#5eead4",
        signal: "#fbbf24",
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
        sans: ['"Inter"', '"IBM Plex Sans Arabic"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
