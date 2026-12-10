/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nature: {
          50: "#efff9b",
          100: "#d9fa6b",
          200: "#b9eb52",
          300: "#91cf58",
          400: "#65b978",
          500: "#48a78a",
          600: "#38838a",
          700: "#315b70",
          800: "#20384d",
          900: "#122234",
          950: "#091522",
        },
        parchment: {
          50: "#080d14",
          100: "#0e1621",
          200: "#152230",
          300: "#203143",
          400: "#35495b",
          500: "#53697a",
        },
        earth: {
          dark: "#101a26",
          deep: "#080d14",
          card: "#111e2b",
          border: "#26384a",
        },
        ochre: {
          500: "#D97706",
          600: "#B45309",
        }
      },
      fontFamily: {
        serif: ["Space Grotesk", "Arial", "sans-serif"],
        sans: ["Space Grotesk", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "SFMono-Regular", "monospace"],
      }
    },
  },
  plugins: [],
}
