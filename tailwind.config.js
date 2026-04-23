/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        background: '#070A10',
        surface: '#0D1117',
        card: '#111620',
        border: '#1C2333',
        'accent-blue': '#4F8EF7',
        'accent-teal': '#00C9A7',
        primary: '#EDF0FF',
        muted: '#6B7799',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
      borderWidth: {
        3: '3px',
      },
    },
  },
  plugins: [],
}
