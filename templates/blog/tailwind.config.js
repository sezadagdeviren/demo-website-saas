/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)'],
        serif: ['var(--font-merriweather)'],
        mono: ['var(--font-jetbrains-mono)'],
      },
      colors: {
        primary: {
          50: 'var(--color-primary-50)',
          100: 'var(--color-primary-100)',
          200: 'var(--color-primary-200)',
          300: 'var(--color-primary-300)',
          400: 'var(--color-primary-400)',
          500: 'var(--color-primary-500)',
          600: 'var(--color-primary-600)',
          700: 'var(--color-primary-700)',
          800: 'var(--color-primary-800)',
          900: 'var(--color-primary-900)',
        },
        secondary: {
          50: 'var(--color-secondary-50)',
          100: 'var(--color-secondary-100)',
          200: 'var(--color-secondary-200)',
          300: 'var(--color-secondary-300)',
          400: 'var(--color-secondary-400)',
          500: 'var(--color-secondary-500)',
          600: 'var(--color-secondary-600)',
          700: 'var(--color-secondary-700)',
          800: 'var(--color-secondary-800)',
          900: 'var(--color-secondary-900)',
        },
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        muted: 'var(--color-muted)',
        accent: 'var(--color-accent)',
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: 'var(--color-foreground)',
            a: {
              color: 'var(--color-primary-600)',
              '&:hover': {
                color: 'var(--color-primary-700)',
              },
            },
            h1: {
              color: 'var(--color-foreground)',
              fontFamily: theme('fontFamily.serif'),
            },
            h2: {
              color: 'var(--color-foreground)',
              fontFamily: theme('fontFamily.serif'),
            },
            h3: {
              color: 'var(--color-foreground)',
              fontFamily: theme('fontFamily.serif'),
            },
            h4: {
              color: 'var(--color-foreground)',
              fontFamily: theme('fontFamily.serif'),
            },
            blockquote: {
              color: 'var(--color-foreground)',
              borderLeftColor: 'var(--color-primary-300)',
            },
            code: {
              color: 'var(--color-foreground)',
              backgroundColor: 'var(--color-foreground-5)',
              fontFamily: theme('fontFamily.mono'),
              borderRadius: theme('borderRadius.md'),
              padding: '0.2em 0.4em',
            },
            pre: {
              backgroundColor: 'var(--color-foreground-5)',
              fontFamily: theme('fontFamily.mono'),
            },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
