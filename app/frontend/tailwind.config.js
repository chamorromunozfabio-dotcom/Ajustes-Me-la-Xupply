/** @type {import('tailwindcss').Config} */

// La paleta `brand` sigue los colores publicados por el CMS (bloque ui.shell).
// Si todavía no se publicaron, se usan los valores originales de Xupply.
const channelColor = (variable, fallback) =>
  `rgb(var(${variable}, ${fallback}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: channelColor('--shell-primary-channels', '20 143 124'),
          dark: channelColor('--shell-primary-dark-channels', '14 117 103'),
          light: channelColor('--shell-primary-light-channels', '110 215 198'),
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: channelColor('--shell-primary-channels', '20 143 124'),
          600: channelColor('--shell-primary-dark-channels', '14 117 103'),
          700: '#075985',
        },
      },
    },
  },
  plugins: [],
};
