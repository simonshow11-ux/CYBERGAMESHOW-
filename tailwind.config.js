/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          blue: '#00AEEF',
          pink: '#ED008C',
          tiffany: '#B2EBF2',
          green: '#2E8B57',
          red: '#B22222',
          bg: '#07070F',
          dark: '#040408',
          panel: '#0D0D18',
          void: '#050508',
          gold: '#FFD700',
        },
      },
      fontFamily: {
        cyber: ['Orbitron', 'Exo 2', 'sans-serif'],
        display: ['Bangers', 'Impact', 'sans-serif'],
      },
      borderRadius: {
        cyber: '1rem',
        xl: '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        'cyber-blue': '0 0 8px rgba(0,174,239,0.6), 0 0 24px rgba(0,174,239,0.35), 0 0 60px rgba(0,174,239,0.15), 0 0 140px rgba(0,174,239,0.05)',
        'cyber-pink': '0 0 10px rgba(237,0,140,0.7), 0 0 30px rgba(237,0,140,0.35), 0 0 80px rgba(237,0,140,0.15), 0 0 180px rgba(237,0,140,0.05)',
        'cyber-green': '0 0 8px rgba(46,139,87,0.6), 0 0 24px rgba(46,139,87,0.3), 0 0 60px rgba(46,139,87,0.12)',
        'cyber-red': '0 0 8px rgba(178,34,34,0.6), 0 0 24px rgba(178,34,34,0.3), 0 0 60px rgba(178,34,34,0.12)',
        'cyber-gold': '0 0 10px rgba(255,215,0,0.6), 0 0 30px rgba(255,215,0,0.3), 0 0 80px rgba(255,215,0,0.12)',
        'ice': '0 0 10px #B2EBF2, 0 0 30px rgba(178,235,242,0.35), 0 0 80px rgba(178,235,242,0.1)',
        'neon': '0 0 5px currentColor, 0 0 25px currentColor, 0 0 50px currentColor',
        'arena': '0 0 20px rgba(237,0,140,0.5), 0 0 60px rgba(237,0,140,0.2), 0 0 140px rgba(237,0,140,0.08)',
        /* Premium depth shadows for cards/panels */
        'depth': '0 4px 20px rgba(0,0,0,0.6), 0 12px 50px rgba(0,0,0,0.4)',
        'depth-lg': '0 8px 30px rgba(0,0,0,0.7), 0 20px 60px rgba(0,0,0,0.5)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'scanlines': 'scanlines 8s linear infinite',
        'glitch': 'glitch 0.3s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shake': 'shake 0.5s ease-in-out',
        'ice-appear': 'iceAppear 0.5s ease-out forwards',
        'gold-rain': 'goldRain 1s ease-in infinite',
        'light-sweep': 'lightSweep 6s ease-in-out infinite',
        'score-pop': 'scorePop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px #00AEEF, 0 0 20px rgba(0,174,239,0.3)' },
          '50%': { boxShadow: '0 0 20px #00AEEF, 0 0 50px rgba(0,174,239,0.5), 0 0 100px rgba(0,174,239,0.15)' },
        },
        scanlines: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100%' },
        },
        glitch: {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
        iceAppear: {
          '0%': { opacity: '0', filter: 'blur(10px)' },
          '100%': { opacity: '1', filter: 'blur(0)' },
        },
        goldRain: {
          '0%': { transform: 'translateY(-100vh)', opacity: '1' },
          '100%': { transform: 'translateY(100vh)', opacity: '0' },
        },
        lightSweep: {
          '0%': { transform: 'translateX(-100%) skewX(-15deg)' },
          '100%': { transform: 'translateX(400%) skewX(-15deg)' },
        },
        scorePop: {
          '0%': { transform: 'scale(0.3)', opacity: '0', filter: 'blur(8px)' },
          '60%': { transform: 'scale(1.15)', opacity: '1', filter: 'blur(0)' },
          '80%': { transform: 'scale(0.95)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
