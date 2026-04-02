export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: '#0f172a',
          teal: '#0f766e',
          coral: '#f97316',
          mist: '#ecfeff'
        }
      },
      boxShadow: {
        soft: '0 24px 60px rgba(15, 23, 42, 0.12)'
      }
    }
  },
  plugins: []
};
