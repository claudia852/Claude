import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
      },
      colors: {
        ink: '#111111',
        paper: '#fafaf8',
        accent: '#0a5c36',
        signal: '#c73e1d',
        warn: '#b8860b',
      },
    },
  },
  plugins: [],
};

export default config;
