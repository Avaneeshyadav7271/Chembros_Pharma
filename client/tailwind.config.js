/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#183153',
        blue: {
          corporate: '#315B85',
          hover: '#264869'
        },
        surface: {
          white: '#FFFFFF',
          grey: '#F5F7F9'
        },
        border: {
          subtle: '#E3E8ED'
        },
        ink: {
          primary: '#303B46',
          secondary: '#687583'
        },
        teal: {
          accent: '#4D8985'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'Arial', 'sans-serif'],
        display: ['Manrope', 'Inter', 'Arial', 'sans-serif']
      },
      boxShadow: {
        subtle: '0 1px 3px rgba(24, 49, 83, 0.06)',
        card: '0 2px 6px rgba(24, 49, 83, 0.07)'
      }
    }
  },
  plugins: []
};
