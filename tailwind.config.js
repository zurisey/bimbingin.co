/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bimbingin: {
          dark: '#1a4731',    // Hijau Gelap
          teal: '#2c6e5e',    // Hijau Teal
          mustard: '#c09344', // Kuning Mustard
          beige: '#e6dac3',   // Krem
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}