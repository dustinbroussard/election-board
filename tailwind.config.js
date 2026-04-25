/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dem: '#2563eb',
        gop: '#dc2626',
        tossup: '#94a3b8',
        ind: '#059669',
      },
    },
  },
  plugins: [],
};
