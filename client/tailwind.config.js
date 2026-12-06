/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        adkart: {
          navy: '#101F3D',
          'navy-light': '#1B315E',
          orange: '#F97316',
          'orange-hover': '#EA580C',
          bg: '#F5F7FA',
          surface: '#FFFFFF',
          ink: '#202124',
          muted: '#5F6368'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      }
    }
  },
  plugins: []
};
