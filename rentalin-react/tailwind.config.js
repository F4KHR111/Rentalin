/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066CC', // Biru Brand Rentalin
        secondary: '#FF9F1C', // Oranye Aksen
      }
    },
  },
  plugins: [],
}