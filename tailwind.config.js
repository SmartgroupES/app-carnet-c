/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./frontend/**/*.{html,ts,js}"
  ],
  safelist: [
    'grid-cols-10'
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        dark: '#0f172a'
      }
    }
  },
  plugins: [],
}
