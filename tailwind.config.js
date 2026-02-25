/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f6f7f9',
          100: '#eceef2',
          200: '#d5dae2',
          300: '#b1bac9',
          400: '#8794ab',
          500: '#687690',
          600: '#535e76',
          700: '#444d61',
          800: '#3b4252',
          900: '#343a47',
          950: '#22262f',
        },
        emerald: {
          accent: '#059669',
          muted: '#d1fae5',
        },
      },
    },
  },
  plugins: [],
}
