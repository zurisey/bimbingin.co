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
          dark: '#123F36',
          teal: '#0C2B25',
          mustard: '#AE935C',
          beige: '#E6DAC4',
          card: '#E2D9C9',
          panel: '#ECE2D0',
          input: '#F2ECE2',
          espresso: '#26231B',
          charcoal: '#3F3B32',
          muted: '#5C574D',
          indigo: '#3E42A0',
          selected: '#E8D84B',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Orelega One', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}