import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontSize: {
        selo: '11px',
        'corpo-s': '13px',
        corpo: '15px',
        'titulo-pagina': '28px',
      },
      screens: {
        wide: '1792px',
      },
      zIndex: {
        confirm: '60',
        'confirm-content': '70',
        confetti: '80',
      },
      transitionProperty: {
        width: 'width',
      },
      fontFamily: {
        display: [
          '"JetBrains Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
      keyframes: {
        'wall-slide': {
          to: { transform: 'translateX(-50%)' },
        },
        'cursor-blink': {
          '50%': { opacity: '0' },
        },
        // duas piscadas lentas em 2,4 s
        'target-flash': {
          '0%, 100%': { backgroundColor: 'transparent' },
          '50%': { backgroundColor: 'rgb(122 56 202 / 0.35)' },
        },
        'swap-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
        // curtir: o coração pulsa e um anel se abre; tirar: ele parte e cai
        'like-pop': {
          '0%': { transform: 'scale(0.6)' },
          '50%': { transform: 'scale(1.45)' },
          '100%': { transform: 'scale(1)' },
        },
        'like-ring': {
          from: { opacity: '0.9', transform: 'scale(0.4)' },
          to: { opacity: '0', transform: 'scale(2.4)' },
        },
        'break-left': {
          '30%': { transform: 'translate(-3px, 0) rotate(-12deg)' },
          '100%': {
            opacity: '0',
            transform: 'translate(-8px, 16px) rotate(-40deg)',
          },
        },
        'break-right': {
          '30%': { transform: 'translate(3px, 0) rotate(12deg)' },
          '100%': {
            opacity: '0',
            transform: 'translate(8px, 16px) rotate(40deg)',
          },
        },
        'heart-back': {
          '0%, 55%': { opacity: '0', transform: 'scale(0.4)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'count-down': {
          from: { transform: 'translateY(-100%)' },
          to: { transform: 'none' },
        },
      },
      animation: {
        'like-pop': 'like-pop 400ms ease-out',
        'like-ring': 'like-ring 500ms ease-out forwards',
        'break-left': 'break-left 650ms ease-in forwards',
        'break-right': 'break-right 650ms ease-in forwards',
        'heart-back': 'heart-back 650ms ease-out',
        'count-down': 'count-down 250ms ease-out',
        'wall-slide': 'wall-slide 90s linear infinite',
        'cursor-blink': 'cursor-blink 1s steps(2, jump-none) infinite',
        'swap-in': 'swap-in 250ms ease-out',
        'target-flash': 'target-flash 1200ms ease-in-out 2',
      },
      colors: {
        primary: {
          DEFAULT: '#7A38CA',
          light: '#9D52E8',
          hover: '#8B47DB',
          'hover-light': '#AE63F9',
        },
        dark: {
          bg: '#1A1C26',
          'bg-light': '#1F2029',
          'bg-lighter': '#25262F',
          'bg-darker': '#0F1117',
          card: '#181920',
          border: '#2A2B36',
          'field-border': '#6B6F86',
        },
      },
      textColor: {
        primary: '#7A38CA',
        'primary-light': '#9D52E8',
        'primary-link': '#B88AF2',
      },
      backgroundColor: {
        primary: '#7A38CA',
        'primary-light': '#9D52E8',
        'primary-hover': '#8B47DB',
        'primary-hover-light': '#AE63F9',
      },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant(
        'nesthub',
        '@media (max-width: 1024px) and (max-height: 600px)'
      )
      addVariant('asus', '@media (min-width: 1071px) and (max-height: 695px)')
    }),
  ],
}
