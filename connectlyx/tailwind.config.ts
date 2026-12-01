import type { Config } from 'tailwindcss';

// Palette ClientlyX « Soleil et prune » (14/11/2026) : prune pour le sérieux,
// orange pour les actions, jaune en touche. Les noms de jetons historiques
// (green, blue, navy) sont gardés pour ne pas toucher toutes les pages :
// green = orange d'action, blue = prune clair, navy = prune.
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        green: { DEFAULT: '#1E88E5', text: '#1565C0', soft: '#E3F2FD' },
        blue: { DEFAULT: '#1565C0', text: '#0D47A1', soft: '#E8F1FB' },
        navy: { DEFAULT: '#0D2B4E', deep: '#081C33' },
        sun: '#FFC93C',
        ink: '#0D2B4E',
        muted: '#4A5B70',
        soft: '#F4F8FC',
        line: '#E2EAF2',
        warn: { DEFAULT: '#C62828', soft: '#FDECEC' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '1440px', wide: '1440px' },
      boxShadow: {
        card: '0 1px 2px rgba(13,43,78,.05), 0 8px 24px rgba(13,43,78,.05)',
        float: '0 24px 60px -12px rgba(13,43,78,.25)',
      },
    },
  },
  plugins: [],
} satisfies Config;
