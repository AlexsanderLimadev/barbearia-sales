/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: '#09090B',
        card: '#121215',
        cardHover: '#18181D',
        subtleBorder: '#27272A',
        gold: {
          50: '#FBF8EE',
          100: '#F6EFCF',
          200: '#ECDDA0',
          300: '#DFC26D',
          400: '#E5C05B',
          500: '#D4AF37', // Gold signature from logo
          600: '#BA8E23',
          700: '#946C18',
          800: '#755417',
          900: '#5F4416',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold-glow': '0 0 25px -5px rgba(212, 175, 55, 0.35)',
        'gold-sm': '0 0 12px -2px rgba(212, 175, 55, 0.25)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
