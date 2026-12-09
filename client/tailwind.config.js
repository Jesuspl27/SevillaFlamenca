/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        flamenco: '#B3122B', // rojo flamenco
        granate: '#7A0C1E',
        tinta: '#1A1414',
        crema: '#FBF4E6',
        oro: '#C69C3F',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Lato', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
