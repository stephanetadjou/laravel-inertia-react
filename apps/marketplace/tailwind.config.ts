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
        // Thème Belyah « Émeraude et sable » : émeraude (actions), bleu-vert nuit (textes, fonds sombres), sable doré (accent).
        green: { DEFAULT: '#16807A', text: '#0E6B66', soft: '#DDF2EF' },
        blue: { DEFAULT: '#1F6F6A', text: '#0B4F4B', soft: '#E6F2F0' },
        navy: { DEFAULT: '#0F3D3E', deep: '#0A2B2C' },
        sun: '#E8C07D',
        ink: '#0F3D3E',
        muted: '#55706B',
        soft: '#F2F7F5',
        line: '#DDE7E4',
        warn: { DEFAULT: '#C62828', soft: '#FDECEC' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      maxWidth: { page: '120rem', wide: '120rem' },
      boxShadow: {
        card: '0 1px 2px rgba(15,61,62,.05), 0 8px 24px rgba(15,61,62,.05)',
        float: '0 24px 60px -12px rgba(15,61,62,.25)',
      },
    },
  },
  plugins: [],
} satisfies Config;
