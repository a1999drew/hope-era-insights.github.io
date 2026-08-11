/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0D0C',
          soft: '#121613',
          softer: '#1A201C',
          muted: '#8A968F',
        },
        jade: {
          DEFAULT: '#16B88A',
          deep: '#0A5F49',
          light: '#5FDCB4',
        },
        gold: {
          DEFAULT: '#D9A441',
          deep: '#B5842A',
          light: '#F0C97A',
        },
        ice: {
          DEFAULT: '#6C9BD1',
          deep: '#4A76AC',
        },
        paper: {
          DEFAULT: '#F5F7F6',
          soft: '#EAEEEC',
          softer: '#DEE4E1',
        },
        slate: {
          DEFAULT: '#5B655F',
        },
        brick: {
          DEFAULT: '#C1543C',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(10, 13, 12, 0.28)',
        'glass-sm': '0 4px 16px rgba(10, 13, 12, 0.18)',
        'glow-jade': '0 0 40px rgba(22, 184, 138, 0.25)',
        'glow-gold': '0 0 40px rgba(217, 164, 65, 0.2)',
      },
      backgroundImage: {
        'mesh-dark':
          'radial-gradient(at 15% 20%, rgba(22,184,138,0.16) 0px, transparent 50%), radial-gradient(at 85% 0%, rgba(217,164,65,0.12) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(108,155,209,0.10) 0px, transparent 50%)',
        'mesh-light':
          'radial-gradient(at 15% 20%, rgba(22,184,138,0.09) 0px, transparent 50%), radial-gradient(at 85% 0%, rgba(217,164,65,0.08) 0px, transparent 50%), radial-gradient(at 50% 100%, rgba(108,155,209,0.07) 0px, transparent 50%)',
      },
      keyframes: {
        settle: {
          '0%': { transform: 'translateY(6px) rotate(var(--chip-rot, 0deg))', opacity: '0' },
          '100%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
        },
        countUp: {
          '0%': { opacity: '0.4' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        settle: 'settle 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
}
