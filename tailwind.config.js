/** @type {import('tailwindcss').Config} */
export default {
  // CORRIGÉ : Active le support du mode sombre basé sur la classe 'dark'
  darkMode: 'class', 
  
  content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}