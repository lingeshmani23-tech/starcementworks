/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#071B2B',
          'navy-dark': '#04121E',
          navyDark: '#04121E',
          'navy-light': '#0E2B44',
          navyLight: '#0E2B44',
          teal: '#167D8D',
          'teal-dark': '#11626F',
          tealDark: '#11626F',
          aqua: '#B9E4E8',
          'aqua-tint': '#E6F5F7',
          aquaTint: '#E6F5F7',
          grey: '#EEEEEE',
          'grey-border': '#D5DCE0',
          greyBorder: '#D5DCE0',
          slate: '#354A5A',
          muted: '#596E7E',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Noto Sans Tamil', 'sans-serif'],
        heading: ['"Space Grotesk"', 'Noto Sans Tamil', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
        tamil: ['Noto Sans Tamil', 'sans-serif'],
      },
      boxShadow: {
        'architectural': '0 2px 12px -2px rgba(7, 27, 43, 0.07), 0 1px 4px -1px rgba(7, 27, 43, 0.04)',
        'elevated': '0 16px 36px -8px rgba(7, 27, 43, 0.16), 0 4px 12px -2px rgba(7, 27, 43, 0.06)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
