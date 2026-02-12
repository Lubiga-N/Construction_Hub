/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8ff",
          100: "#d9edff",
          200: "#bce0ff",
          300: "#8ecbff",
          400: "#58abff",
          500: "#2f88ff",
          600: "#1a6aef",
          700: "#1555d0",
          800: "#1847a8",
          900: "#1a3f84"
        }
      }
    }
  },
  plugins: []
};
