/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF5EB',
        'soft-pink': '#FFD6E0',
        'rose-pink': '#FF8FAB',
        'romantic-red': '#E63946',
        'cherry-red': '#B91C3C',
        'mint-green': '#A8E6CF',
        chocolate: '#632D38',
        lavender: '#CDB4DB',
        'warm-gold': '#FFD700',
      },
      fontFamily: {
        display: ['"Caveat"', '"Patrick Hand"', 'cursive'],
        hand: ['"Patrick Hand"', '"Caveat"', 'cursive'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Quicksand"', '"Nunito"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      animation: {
        float: 'float 4s ease-in-out infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        twinkle: 'twinkle 2.6s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2.8s ease-in-out infinite',
        blink: 'blink 1s step-end infinite',
        'spin-slow': 'spin 18s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.15)' },
        },
        pulseSoft: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.045)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
      boxShadow: {
        paper: '0 10px 30px -10px rgba(99, 45, 56, 0.18), 0 2px 6px rgba(99, 45, 56, 0.08)',
        kawaii: '0 6px 0 rgba(99, 45, 56, 0.16), 0 12px 24px rgba(230, 57, 70, 0.18)',
        glow: '0 0 32px rgba(255, 143, 171, 0.55)',
      },
    },
  },
  plugins: [],
};
