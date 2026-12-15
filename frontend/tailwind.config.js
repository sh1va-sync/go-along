/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#166534',
        accent: '#22C55E',
        canvas: '#F8FAFC',
        ink: '#0F172A',
      },
    },
  },
  plugins: [],
};
