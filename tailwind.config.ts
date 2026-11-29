import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        charcoal: {
          50: "#F6F6F6",
          100: "#E7E7E7",
          200: "#D1D1D1",
          300: "#B0B0B0",
          400: "#888888",
          500: "#606060",
          600: "#444444",
          700: "#2D2D2D",
          800: "#1A1A1A",
          900: "#111111",
          950: "#0A0A0A",
        },
        gold: {
          50: "#FAF7EE",
          100: "#F3ECD7",
          200: "#E7D7AF",
          300: "#DBC187",
          400: "#CEAC60",
          500: "#C5A059", // Signature metallic gold
          600: "#A8833B",
          700: "#84652A",
          800: "#624A1D",
          900: "#413012",
        },
        champagne: {
          50: "#FDFBF7",
          100: "#F9F5EC",
          200: "#F1E8D5",
          300: "#E9DBBD",
          400: "#E1CEA6",
          500: "#D8C18E",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Cormorant Garamond", "Didot", "Bodoni MT", "Cinzel", "Georgia", "serif"],
        sans: ["var(--font-inter)", "Plus Jakarta Sans", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: {
        widest2: "0.25em",
        widest3: "0.35em",
      },
      boxShadow: {
        luxury: "0 10px 40px -10px rgba(0,0,0,0.06)",
        'luxury-hover': "0 20px 50px -12px rgba(197, 160, 89, 0.15)",
        card: "0 2px 12px 0 rgba(0, 0, 0, 0.04)",
      },
    },
  },
  plugins: [],
};
export default config;
