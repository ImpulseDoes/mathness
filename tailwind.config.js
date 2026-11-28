/** @type {import('tailwindcss').Config} */
module.exports = {

  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',

  theme: {

    extend: {

      colors: {

        fg: 'rgb(var(--fg) / <alpha-value>)',
        bg: 'rgb(var(--bg) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',

      },

    },

  },

  plugins: [],

}