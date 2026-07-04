/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary':    '#FFFFFF',
        'bg-secondary':  '#FAF8F5',
        'bg-card':       '#F5F2EE',
        'accent-red':    '#CC0000',
        'accent-red-dim':'#8B0000',
        'ink-black':     '#000000',
        'text-primary':  '#0A0A0A',
        'text-secondary':'#6B6B6B',
        'border-color':  '#E0DEDA',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Impact', 'sans-serif'],
        body:    ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.3em',
      },
      borderRadius: {
        DEFAULT: '0px',
        none:    '0px',
      },
    },
  },
  plugins: [],
}
