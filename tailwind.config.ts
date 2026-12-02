import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fuego: { 300: "#ffb070", 400: "#ff8a3d", 500: "#ff5a1f", 600: "#e63a12", 700: "#b82a0c" },
        carbon: { 950: "#08080a", 900: "#0f0f12", 850: "#151519", 800: "#1c1c21", 700: "#2a2a31", 600: "#3a3a43" },
      },
      fontFamily: {
        display: ['"Bebas Neue"', "Impact", "sans-serif"],
        body: ['"Barlow"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
