/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        goa: {
          indigo: '#080D1A',      // Deep Space Indigo
          card: '#0F172A',        // Slate Navy Card Fill
          cardHover: '#1E293B',   // Subtle Card Hover Fills
          cyan: '#00F5D4',        // Crisp Coastal Cyan Accent
          coral: '#FF5E7E',       // Sunset Coral Highlight
          orange: '#FF9966',      // Sunset Orange Accent
          gold: '#F4D03F',        // Soft Sand Gold
          text: '#F8FAFC',        // High Contrast Primary Text
          muted: '#94A3B8',       // Muted Secondary Text
          subtle: '#64748B',      // Subtle Label / Subtext
        }
      },
      fontFamily: {
        fraunces: ['Fraunces', 'Georgia', 'serif'],
        manrope: ['Manrope', 'sans-serif'],
      },
      backgroundImage: {
        'space-mesh': 'radial-gradient(circle at 15% 15%, rgba(0, 245, 212, 0.12) 0%, transparent 45%), radial-gradient(circle at 85% 85%, rgba(255, 94, 126, 0.12) 0%, transparent 50%), radial-gradient(circle at 50% 50%, rgba(244, 208, 63, 0.08) 0%, transparent 60%)',
        'subtle-border': 'linear-gradient(135deg, rgba(255, 94, 126, 0.4) 0%, rgba(0, 245, 212, 0.4) 50%, rgba(244, 208, 63, 0.4) 100%)',
      },
      animation: {
        'mesh-glow': 'meshGlow 16s ease-in-out infinite alternate',
        'pulse-subtle': 'pulseSubtle 4s ease-in-out infinite',
      },
      keyframes: {
        meshGlow: {
          '0%': { transform: 'scale(1) translateY(0px)' },
          '50%': { transform: 'scale(1.08) translateY(-10px)' },
          '100%': { transform: 'scale(1) translateY(0px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        }
      }
    },
  },
  plugins: [],
}


