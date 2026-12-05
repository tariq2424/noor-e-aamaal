// App ke rang aur font. Tailwind 3 isliye liya hai ki Samsung Internet 20 jaise purane browser par bhi
// rang aur transparency bilkul sahi dikhein.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "emerald-night": "#052a1e",
        "emerald-deep": "#0b3d2e",
        "emerald-main": "#0b5d3b",
        "emerald-soft": "#e3efe8",
        gold: "#b8912f",
        "gold-bright": "#e2bf55",
        "gold-soft": "#f3e8c8",
        cream: "#fbf6e9",
        ivory: "#fffdf6",
        ink: "#1d2b24",
      },
      fontFamily: {
        sans: ['"Noto Sans"', '"Noto Sans Devanagari"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
