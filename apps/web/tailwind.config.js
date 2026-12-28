/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Direction artistique « Encre & Signal » (doc/DIRECTION_ARTISTIQUE_2026-12-28.html).
      // Utiliser ces noms plutôt que les couleurs et rayons par défaut de Tailwind.
      colors: {
        paper: { DEFAULT: '#F4EFE4', deep: '#EAE4D5' },
        card: '#FBF8F1',
        ink: { DEFAULT: '#161812', soft: '#4F5147', mute: '#7E7868' },
        line: { DEFAULT: '#D9D2C0', strong: '#B7AF99' },
        // Action et accent. Jamais pour une erreur : voir danger.
        signal: { DEFAULT: '#C93812', deep: '#B8320C', bright: '#E8501F', soft: '#F6D9CC' },
        danger: { DEFAULT: '#9F1239', soft: '#F8DCE3' },
        warn: { DEFAULT: '#8A4B00', soft: '#F3E3C8' },
        valid: { DEFAULT: '#1F6B4F', soft: '#DCE9E1' },
        // Lime : texte uniquement sur fond encre (1,0:1 sur papier).
        signature: '#D4FF3A',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        signature: ['"Instrument Serif"', 'Georgia', 'serif'],
        text: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        data: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { tag: '4px', control: '8px', card: '14px' },
      boxShadow: { proof: '0 34px 60px -38px rgb(22 24 18 / .55)' },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        scan: {
          // le beam fait h-1/3 : -110% = juste au-dessus, 340% = juste en dessous
          from: { transform: 'translateY(-110%)' },
          to: { transform: 'translateY(340%)' },
        },
        // Scène SVG : les keyframes qr-pop/qr-scan/qr-settle vivent dans
        // index.css en CSS pur (pas de classes animate-* associées).
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        scan: 'scan 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
