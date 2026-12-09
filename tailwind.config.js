/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FAF8F5', 100: '#F5EFE6', 200: '#EDE4D6', 300: '#DFD2BE' },
        maroon: { DEFAULT: '#681A28', deep: '#4E0A15', light: '#852233', dark: '#3B0810' },
        gold:   { DEFAULT: '#B89746', light: '#CDB167', dark: '#96782E', pale: '#F2E8CE' },
        forest: { DEFAULT: '#1F2E24', dark: '#142018', light: '#2C3E32' },
        charcoal: '#242220',
        warmgray: '#59524B',
      },
      fontFamily: {
        display: ['var(--font-heading)', 'var(--font-zari)', 'var(--font-lora)', 'var(--font-tamil)', 'Georgia', 'serif'],
        heading: ['var(--font-heading)', 'var(--font-zari)', 'var(--font-lora)', 'var(--font-tamil)', 'Georgia', 'serif'],
        zari:    ['var(--font-zari)', 'var(--font-heading)', 'Georgia', 'serif'],
        serif:   ['var(--font-heading)', 'var(--font-zari)', 'var(--font-lora)', 'var(--font-tamil)', 'Georgia', 'serif'],
        lora:    ['var(--font-lora)', 'var(--font-tamil)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'var(--font-jost)', 'var(--font-poppins)', 'var(--font-tamil)', 'system-ui', 'sans-serif'],
        sans:    ['var(--font-sans)', 'var(--font-jost)', 'var(--font-poppins)', 'var(--font-tamil)', 'system-ui', 'sans-serif'],
        jost:    ['var(--font-jost)', 'var(--font-poppins)', 'system-ui', 'sans-serif'],
        poppins: ['var(--font-poppins)', 'system-ui', 'sans-serif'],
        source:  ['var(--font-jost)', 'var(--font-poppins)', 'var(--font-tamil)', 'system-ui', 'sans-serif'],
        cormorant: ['var(--font-cormorant)', 'Garamond', 'serif'],
        editorial: ['var(--font-heading)', 'var(--font-cormorant)', 'Garamond', 'serif'],
        tamil:   ['var(--font-tamil)', 'var(--font-lora)', 'serif'],
      },
      letterSpacing: { widest: '.15em', ultra: '.2em' },
    },
  },
  plugins: [],
};
