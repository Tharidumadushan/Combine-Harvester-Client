import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        aswenna: {
          green: "#2D5A27",
          gold: "#E9C46A",
          cream: "#FEFAE0",
          navy: "#1A2E44",
        },
      },
    },
  },
  plugins: [],
};
export default config;