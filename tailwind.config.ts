import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./design-system/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          1: 'var(--color-primary-1)',
          2: 'var(--color-primary-2)',
          3: 'var(--color-primary-3)',
          4: 'var(--color-primary-4)',
          5: 'var(--color-primary-5)',
          6: 'var(--color-primary-6)',
          7: 'var(--color-primary-7)',
          8: 'var(--color-primary-8)',
          9: 'var(--color-primary-9)',
        },
        neon: {
          pink: 'var(--color-neon-pink)',
          purple: 'var(--color-neon-purple)',
          blue: 'var(--color-neon-blue)',
          green: 'var(--color-neon-green)',
        },
        bg: {
          primary: 'var(--color-bg-primary)',
          secondary: 'var(--color-bg-secondary)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
        },
        glass: {
          bg: 'var(--glass-bg)',
          border: 'var(--glass-border)',
          shadow: 'var(--glass-shadow)',
        },
        typography: {
          sans: 'var(--font-sans)',
          mono: 'var(--font-mono)',
          serif: 'var(--font-serif)',
        },
      },
      spacing: {
        '0': '0px',
        '1': '0.25rem',
        '2': '0.5rem',
        '3': '0.75rem',
        '4': '1rem',
        '5': '1.25rem',
        '6': '1.5rem',
        '7': '1.75rem',
        '8': '2rem',
        '9': '2.25rem',
        '10': '2.5rem',
        '12': '3rem',
        '14': '3.5rem',
        '16': '4rem',
        '20': '5rem',
        '24': '6rem',
        '28': '7rem',
        '32': '8rem',
        '36': '9rem',
        '40': '10rem',
        '44': '11rem',
        '48': '12rem',
        '52': '13rem',
        '56': '14rem',
        '60': '15rem',
        '64': '16rem',
        '72': '18rem',
        '80': '20rem',
        '96': '24rem',
      },
      typography: {
        DEFAULT: {
          css: {
            fontFamily: 'var(--font-sans)',
            lineHeight: '1.5',
            color: 'var(--color-text-primary)',
          },
        },
        mono: {
          css: {
            fontFamily: 'var(--font-mono)',
          },
        },
        serif: {
          css: {
            fontFamily: 'var(--font-serif)',
          },
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, var(--color-primary-1) 0%, var(--color-primary-3) 100%)',
        'gradient-neon': 'linear-gradient(135deg, var(--color-neon-pink) 0%, var(--color-neon-blue) 100%)',
      },
      boxShadow: {
        glass: 'var(--glass-shadow)',
      },
      backdropFilter: {
        glass: 'var(--glass-bg) blur(12px)',
      },
      keyframes: {
        'float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'justify': {
          '0%': { 'justify-content': 'flex-start' },
          '100%': { 'justify-content': 'flex-end' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'justified': 'justify 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;