/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 0 1px rgba(148, 163, 184, 0.08), 0 20px 80px rgba(2, 6, 23, 0.45)',
      },
    },
  },
  plugins: [],
};

