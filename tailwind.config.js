import defaultTheme from "tailwindcss/defaultTheme";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
    "./node_modules/flowbite/**/*.js",
  ],
  theme: {
    extend: {
      keyframes: {
        "slide-up": {
          from: { opacity: "0", transform: "translateY(1rem)" },
        },
      },
      animation: {
        "slide-up": "slide-up 200ms ease-out",
      },
      boxShadow: {
        block: "6px 6px 0 0 #0f172a",
        "block-sm": "3px 3px 0 0 #0f172a",
      },
      fontFamily: {
        display: ["Space Grotesk Variable", ...defaultTheme.fontFamily.sans],
        sans: ["Inter", ...defaultTheme.fontFamily.sans],
      },
    },
  },
  plugins: [require("flowbite/plugin")],
};
