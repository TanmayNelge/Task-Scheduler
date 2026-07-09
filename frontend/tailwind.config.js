/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0f172a', // slate-900 base background
          card: '#1e293b',    // slate-800 card background
          border: '#334155',  // slate-700 borders
        },
        accent: {
          DEFAULT: '#6366f1', // indigo-500
          hover: '#4f46e5',
        },
      },
    },
  },
  plugins: [],
};