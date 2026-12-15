/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#181e15',
          white: '#ffffff',
          tertiary: '#333333',
          inverse: '#d1d2d5',
          base: '#000000',
          raised: '#c190ff',
          raisedHover: '#b178ff',
          inkAccent: '#6d28d9',
        },
        text: {
          primary: '#181e15',
          secondary: '#ffffff',
          tertiary: '#333333',
          inverse: '#d1d2d5',
        },
        surface: {
          base: '#000000',
          raised: '#c190ff',
          muted: '#f5f5f7',
          card: '#ffffff',
          darkCard: '#111310',
          darkMuted: '#181c16',
        },
      },
      fontFamily: {
        primary: ['Lazzer', 'Plus Jakarta Sans', 'sans-serif'],
        head: ['Lazzer', 'Plus Jakarta Sans', 'sans-serif'],
        body: ['Lazzer', 'Plus Jakarta Sans', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '16px' }],
        sm: ['14px', { lineHeight: '20px' }],
        md: ['16px', { lineHeight: '24px' }],
        base: ['16px', { lineHeight: '24px' }],
        lg: ['18px', { lineHeight: '26px' }],
        xl: ['21px', { lineHeight: '28px' }],
        '2xl': ['24px', { lineHeight: '32px' }],
        '3xl': ['28px', { lineHeight: '36px' }],
        '4xl': ['40px', { lineHeight: '48px' }],
      },
      borderRadius: {
        'token-xs': '5px',
        'token-sm': '10px',
        'token-md': '100px',
      },
      transitionDuration: {
        instant: '100ms',
        fast: '200ms',
        normal: '400ms',
        slow: '420ms',
      },
    },
  },
  plugins: [],
};
