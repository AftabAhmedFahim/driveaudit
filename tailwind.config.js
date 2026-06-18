/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sreda"', 'sans-serif'],
        body: ['"SFProDisplay"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"SFProDisplay"', 'sans-serif'],
      },
      colors: {
        brand: {
          DEFAULT: '#2db96e', // Vibrant green used for buttons and main fills
          hover: '#28a562',   // Darker green for hover states
          light: '#3db274',   // Lighter green for text and icons
          dark: '#2d8a5a',    // Dark forest green for gradients
        },
        forest: {
          50:  '#f0faf4',
          100: '#d6f2e0',
          200: '#aee4c3',
          300: '#76ce9c',
          400: '#3db274',
          500: '#1f9658',
          600: '#147a46',
          700: '#116139',
          800: '#104d2e',
          900: '#0e3f27',
        },
        slate: {
          950: '#0a0f0d',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      }
    },
  },
  plugins: [],
}