/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './404.html', './prenove.html', './suhomontaza.html', './assets/js/**/*.js', './scripts/reviews.mjs'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1.25rem', md: '2rem', xl: '2.5rem' }, screens: { '2xl': '1240px' } },
    extend: {
      colors: {
        // Base
        graphite: { DEFAULT: '#2B2E33', 900: '#1F2125', 800: '#23262A', 600: '#3A3E44', 500: '#4A4E55' },
        muted: '#5A5E66', // AA on cream (5.8:1) and on sand (4.7:1)
        cream: '#F5F2ED',
        sand: { DEFAULT: '#E4DACB', light: '#EDE6DB' },
        // Matte accents (+ darker shades only where white/small text needs WCAG AA)
        terracotta: { DEFAULT: '#B8684E', 600: '#A65A41', 700: '#9C543D', 800: '#86462F', 100: '#F1E1D9' },
        sage: { DEFAULT: '#8C9A84', 100: '#E3E7DF', 700: '#5F6D58' },
        dusty: { DEFAULT: '#7C8FA1', 100: '#E1E6EB' },
      },
      fontFamily: {
        heading: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl: '12px', '2xl': '16px', '3xl': '24px' },
      boxShadow: {
        soft: '0 1px 2px rgba(43,46,51,.05), 0 8px 24px -8px rgba(43,46,51,.14)',
        lift: '0 2px 4px rgba(43,46,51,.06), 0 18px 40px -14px rgba(43,46,51,.24)',
      },
      maxWidth: { prose: '62ch' },
    },
  },
  plugins: [],
};
