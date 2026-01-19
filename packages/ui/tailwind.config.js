/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Suits-inspired color palette
        firm: {
          dark: '#0a0a0f',
          darker: '#050508',
          panel: '#12121a',
          border: '#1e1e2e',
          accent: '#c9a227',
          gold: '#d4af37',
          text: '#e8e8ed',
          muted: '#8b8b99',
        },
        agent: {
          harvey: '#1a365d',
          mike: '#2563eb',
          donna: '#dc2626',
          louis: '#7c3aed',
          rachel: '#059669',
        }
      },
      fontFamily: {
        'display': ['Cinzel', 'serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'gold': '0 0 20px rgba(201, 162, 39, 0.3)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
