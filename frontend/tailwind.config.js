/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17221d',
        cream: '#f5f5ef',
        brand: { 50: '#ecfdf4', 100: '#d1fae1', 200: '#a8edc9', 300: '#72dca6', 400: '#45bf85', 500: '#27a36b', 600: '#168457', 700: '#126a48', 900: '#123c2d' },
        citrus: '#f5b942',
      },
      boxShadow: {
        soft: '0 18px 50px -24px rgba(23, 34, 29, .24)',
        card: '0 4px 18px rgba(23, 34, 29, .06)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
