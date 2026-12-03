// 


/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      animation: {
        marquee: 'marquee 22s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      colors: {
        // Palaniappa Silks - Royal Maroon & Gold Palette
        brand: {
          // Primary brand colors
          maroon: '#9A0024',       // Primary brand (headings, prices, links)
          maroondark: '#650018',   // Dark maroon (hover, active states)
          gold: '#F7B900',         // Gold (buttons, premium details)
          golddark: '#D9A000',     // Dark gold (button hover)
          ivory: '#FFF5E8',        // Warm ivory background
          rose: '#B33A54',         // Soft maroon highlight
          roseLight: '#E8C3CC',    // Light rose borders and fills
          ink: '#24052F',          // Dark text

          // Legacy names - preserved for existing components
          purple: '#9A0024',
          purpledark: '#650018',
          teal: '#9A0024',
          tealdark: '#650018',
          cream: '#FFF5E8',
          sand: '#E8C3CC',
          magenta: '#9A0024',
          pink: '#F7B900',
          green: '#7A1835',
          deepgreen: '#650018',
        }
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)']
      },
      boxShadow: {
        soft: '0 8px 30px -8px rgba(154,0,36,0.18)'
      },
      borderRadius: {
        xl2: '1.25rem'
      }
    }
  },
  plugins: []
};
