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
      },
      animation: {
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
