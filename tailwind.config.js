const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        raspberry: {
          DEFAULT: '#C2185B',
          50: '#FDF2F7',
          100: '#FCE7F0',
          200: '#F9D0E2',
          300: '#F4A9C7',
          400: '#EC71A3',
          500: '#C2185B',
          600: '#A9144E',
          700: '#8C0F40',
          800: '#710E34',
          900: '#5F102F',
          glow: 'rgba(194, 24, 91, 0.45)',
        },
        palesky: {
          DEFAULT: '#E0F2FE',
          50: '#F8FAFC',
          100: '#F0F9FF',
          200: '#E0F2FE',
          300: '#BAE6FD',
          400: '#7DD3FC',
          500: '#38BDF8',
          glow: 'rgba(224, 242, 254, 0.35)',
        },
        biz: {
          dark: '#080309',
          night: '#0F0612',
          navy: '#180B1D',
          card: 'rgba(24, 11, 28, 0.70)',
          border: 'rgba(194, 24, 91, 0.25)',
          blue: '#C2185B',
          blueLight: '#E91E63',
          cyan: '#E0F2FE',
          cyanGlow: 'rgba(224, 242, 254, 0.35)',
        },
        offwhite: '#F8FAFC',
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        serif: ["Plus Jakarta Sans", "Inter", "sans-serif"],
      }
    },
  },
  plugins: [
    plugin(function({ addVariant }) {
      addVariant('light', 'html.light &');
    }),
  ],
};
