/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Abilita la Dark Mode basata sulla classe
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Colore d'accento guidato dal meteo: la variabile --accent è impostata in App.jsx
        accent: 'rgb(var(--accent) / <alpha-value>)',
      },
    },
  },
  plugins: [],
}
