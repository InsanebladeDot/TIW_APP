/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {
      colors: {
        'gal-primary': '#FFB7C5',
        'gal-secondary': '#F8E1E7',
        'gal-bg': '#FFF9FB',
        'gal-text': '#5D5D5D',
        'gal-border': '#FFD1DC',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
    },
  },
  plugins: [],
}
