/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        night: {
          950: '#05060f',
          900: '#0a0c18',
          850: '#0d1020',
          800: '#111427',
          700: '#1a1e35',
          600: '#262b47',
        },
        violet: {
          DEFAULT: '#7c5cff',
          soft: '#a78bfa',
          deep: '#5b3ce6',
        },
        azure: {
          DEFAULT: '#38bdf8',
          soft: '#7dd3fc',
          deep: '#0ea5e9',
        },
      },
      backgroundImage: {
        'hero-radial':
          'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,92,255,0.18), transparent 60%), radial-gradient(ellipse 60% 50% at 80% 20%, rgba(56,189,248,0.10), transparent 60%)',
      },
      boxShadow: {
        'glow-violet': '0 0 40px -8px rgba(124,92,255,0.45)',
        'glow-azure': '0 0 40px -8px rgba(56,189,248,0.35)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 32px rgba(0,0,0,0.35)',
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
