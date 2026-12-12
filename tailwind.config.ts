import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4A148C", // Dark purple accent
          light: "#6A1B9A",
          dark: "#38006B",
        },
        accent: {
          DEFAULT: "#F9A825", // Light gold accent
          light: "#FFC107",
          dark: "#F57F17",
        },
        neutral: {
          white: "#FFFFFF",
          black: "#000000",
          gray: {
            50: "#FAFAFA",
            100: "#F5F5F5",
            200: "#EEEEEE",
            300: "#E0E0E0",
            400: "#BDBDBD",
            500: "#9E9E9E",
            600: "#757575",
            700: "#616161",
            800: "#424242",
            900: "#212121",
          },
        },
      },
      keyframes: {
        "page-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "none" },
        },
        "card-in": {
          from: { opacity: "0", transform: "translateY(14px) scale(0.98)" },
          to: { opacity: "1", transform: "none" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-8px)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      animation: {
        // `backwards` (not `both`) so no transform lingers afterwards; a lingering
        // transform would trap position:fixed modals and break card hover lifts.
        "page-in": "page-in 0.35s ease-out backwards",
        "card-in": "card-in 0.4s ease-out backwards",
        "slide-down": "slide-down 0.25s ease-out backwards",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "cursive"],
        body: ["var(--font-body)", "cursive"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
