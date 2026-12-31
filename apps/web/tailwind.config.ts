import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-montserrat)', 'var(--font-inter)', 'sans-serif']
      },
      colors: {
        loopfi: {
          blue: '#1A82F7',
          deep: '#0B5EC7',
          navy: '#0A3B7A',
          sky: '#6FB3FF',
          ice: '#F0F6FF',
          border: '#D6E6FB'
        }
      }
    }
  },
  plugins: []
};

export default config;
