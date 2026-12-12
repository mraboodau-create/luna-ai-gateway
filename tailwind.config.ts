import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070A12",
        panel: "#101522",
        cyan: "#7DE7F2",
        violet: "#9D8CFF",
        ember: "#FFB86B"
      },
      boxShadow: {
        lunar: "0 0 40px rgba(125,231,242,.10)",
        panel: "0 16px 50px rgba(0,0,0,.22)"
      }
    }
  },
  plugins: []
};
export default config;
