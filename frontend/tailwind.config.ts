import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f3ff",
          100: "#ebe9fe",
          200: "#d9d6fe",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#6c5ce7",
          700: "#5448ee",
        },
        cosmic: {
          bg: "#0b0d17",
          surface: "#131629",
          elevated: "#181c33",
        },
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "aurora-float": {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "50%": { transform: "translate(16px, -12px) scale(1.06)" },
        },
        "eq-bar": {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.35s ease-out both",
        "aurora-float": "aurora-float 12s ease-in-out infinite",
        "eq-bar": "eq-bar 0.75s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
