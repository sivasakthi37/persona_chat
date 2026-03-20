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
        wa: {
          bg: "#0b141a",
          sidebar: "#111b21",
          bubble_out: "#005c4b",
          bubble_in: "#202c33",
          input: "#2a3942",
          text: "#e9edef",
          muted: "#8696a0",
          green: "#25d366",
          teal: "#00a884",
          header: "#202c33",
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
export default config;
