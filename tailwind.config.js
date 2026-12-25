/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', '"SF Pro Display"', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg:      'var(--bg)',
        surface: 'var(--surface)',
        's2':    'var(--surface-2)',
        accent:  'var(--accent)',
        green:   'var(--green)',
        yellow:  'var(--yellow)',
        red:     'var(--red)',
      },
      borderRadius: {
        card:  '20px',
        input: '12px',
        sheet: '28px',
      },
      backdropBlur: {
        nav: '20px',
      },
    },
  },
  plugins: [],
};
