/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        nunito: ['Nunito', 'sans-serif']
      },
      screens: {
        'xs': '475px',
        '3xl': '1600px',
      },
      spacing: {
        '18': '4.5rem',
      },
      animation: {
        'spin-slow': 'spin 8s linear infinite',
        'fade-in': 'fadeIn 0.6s ease-out',
        'bounce-slow': 'bounce 2s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      lineClamp: {
        2: '2',
        3: '3',
      },
      colors: {
        // Light mode colors
        light: {
          bg: '#ffffff',
          bgSecondary: '#f8fafc',
          bgTertiary: '#f1f5f9',
          text: '#1e293b',
          textSecondary: '#64748b',
          border: '#e2e8f0',
          borderHover: '#cbd5e1',
          accent: '#3b82f6',
          accentHover: '#2563eb',
        },
        // Dark mode colors
        dark: {
          bg: '#0f172a',
          bgSecondary: '#1e293b',
          bgTertiary: '#334155',
          text: '#f8fafc',
          textSecondary: '#cbd5e1',
          border: '#334155',
          borderHover: '#475569',
          accent: '#3b82f6',
          accentHover: '#60a5fa',
        }
      }
    },
  },
  plugins: [],
};
