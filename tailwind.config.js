/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f1f8f4',
          100: '#dceee3',
          200: '#bbddc9',
          300: '#8ec4a6',
          400: '#5ea47f',
          500: '#3c8661',
          600: '#2a6b4c',
          700: '#21553d',
          800: '#1b4432',
          900: '#163829',
          950: '#0b1f17',
        },
        gold: {
          50: '#fdfae9',
          100: '#faf2c7',
          200: '#f5e391',
          300: '#eec952',
          400: '#e4af25',
          500: '#c99316',
          600: '#a57111',
          700: '#855312',
          800: '#6f4216',
          900: '#5e3718',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
