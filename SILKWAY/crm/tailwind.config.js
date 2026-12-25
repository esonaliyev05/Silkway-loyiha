/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#F0F4F9',
          100: '#D9E3F1',
          200: '#B3C7E3',
          300: '#8DAAD5',
          400: '#547EB9',
          500: '#1E3A63',
          600: '#162A4A',
          700: '#12223D',
          800: '#0F1E36',
          900: '#0A1628',
          950: '#060E1B',
        },
        brand: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#FF6600',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
          DEFAULT: '#FF6600',
        },
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        'card-hover': '0 12px 28px -4px rgba(15, 23, 42, 0.08), 0 6px 12px -4px rgba(15, 23, 42, 0.03)',
        'dropdown': '0 10px 30px -5px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
        'modal': '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
      },
      keyframes: {
        ring: { '0%, 100%': { transform: 'rotate(0)' }, '20%, 60%': { transform: 'rotate(16deg)' }, '40%, 80%': { transform: 'rotate(-16deg)' } },
      },
      animation: { ring: 'ring 0.7s ease-in-out' },
      borderRadius: {
        'inherit': 'inherit',
      },
    },
  },
  plugins: [],
}
