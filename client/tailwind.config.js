/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#1F2430',
          dark: '#181C26',
          elevated: '#272D3B'
        },
        crimson: {
          DEFAULT: '#D7262E',
          hover: '#B81E25',
          light: '#FF6B70'
        },
        surface: {
          white: '#FFFFFF',
          grey: '#F4F5F7'
        },
        border: {
          subtle: '#E4E7EC'
        },
        ink: {
          primary: '#1F2430',
          secondary: '#5B6270'
        },
        dye: {
          pink: '#E2477A'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Arial', 'sans-serif'],
        display: ['Sora', 'Inter', 'Arial', 'sans-serif']
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(31, 36, 48, 0.04)',
        card: '0 4px 14px -2px rgba(31, 36, 48, 0.08)'
      }
    }
  },
  plugins: []
};
