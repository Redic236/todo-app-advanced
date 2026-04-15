/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // 编辑级奶油/墨色系 (Aesop 风格) + 保留业务色
        cream: {
          50: '#fbf8f2',
          100: '#f5efe4',
          200: '#ece2cf',
          300: '#dcceb3',
        },
        ink: {
          900: '#1a1a1a',
          800: '#262624',
          700: '#3a3a38',
          600: '#55524d',
          500: '#7b766d',
          400: '#a8a39a',
        },
        primary: {
          DEFAULT: '#3498db',
          dark: '#2472a4',
        },
        success: '#2ecc71',
        danger: '#c0392b',
        warning: '#b8860b',
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'PingFang SC',
          'Microsoft YaHei',
          'sans-serif',
        ],
        serif: [
          '"Cormorant Garamond"',
          'Georgia',
          '"Songti SC"',
          'serif',
        ],
      },
      letterSpacing: {
        editorial: '0.02em',
      },
      boxShadow: {
        card: '0 1px 2px rgba(26,26,26,0.04)',
      },
    },
  },
  plugins: [],
};
