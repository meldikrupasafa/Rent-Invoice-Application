/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/views/**/*.{ejs,html,js}', './public/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FDF2F4',
          100: '#FCE7EB',
          200: '#F8D0D7',
          300: '#F1A9B6',
          400: '#E4758A',
          500: '#D24764',
          600: '#B82B48',
          700: '#9B1E37',
          800: '#8B1D2C', // Primary Crimson Red from Reference App
          900: '#6E1320',
          950: '#42060F'
        },
        gold: {
          50: '#FBF8EE',
          100: '#F5EFCF',
          200: '#EBDE9F',
          300: '#DFC868',
          400: '#D4AF37', // Accent Wedding Gold
          500: '#B8860B',
          600: '#946608',
          700: '#764B09',
          800: '#633D0D',
          900: '#54330F'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      }
    }
  },
  plugins: []
};
