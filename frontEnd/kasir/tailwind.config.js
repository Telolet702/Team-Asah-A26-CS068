// Warna diambil dari desain Figma halaman pelanggan agar kedua halaman seragam.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        maroon: { DEFAULT: '#601819', light: '#741f20' },
        cream: '#fcf5ec',
        blush: '#f8e8e4',
        sun: '#ffe6ab',
        leaf: { DEFAULT: '#2a6145', light: '#e7f2e9' },
        line: '#f0e4da',
        ink: '#2b1a18',
        muted: '#6f5f5a',
        edge: '#a08d86',
      },
      fontFamily: { sans: ['Inter Variable', 'Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
