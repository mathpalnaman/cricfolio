/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2328",
        soft: "#565d66",
        line: "#d9ddd6",
        paper: "#f3f5f0",
        amber: { DEFAULT: "#f9b200", dark: "#e09f00" }, // from the logo
        leather: { DEFAULT: "#a3211b", dark: "#7f1713" },
        board: { DEFAULT: "#12382a", light: "#1c4d3b", line: "#2c6350" }, // the scoreboard
      },
      fontFamily: {
        sans: ["Barlow", "Mukta", "system-ui", "sans-serif"],
        display: ['"Barlow Condensed"', "Khand", "Impact", "sans-serif"],
      },
    },
  },
  plugins: [],
};
