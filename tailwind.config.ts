import type { Config } from 'tailwindcss'
import { fontFamily } from 'tailwindcss/defaultTheme'
import tailwindcssAnimate from 'tailwindcss-animate'

export const statusColors = {
  sPurple: '#27BBA5', // In-Progress — Japahub primary teal
  sOrange: '#FFC552', // Planned — amber
  sCyan: '#177063', // Live — deep green
}

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      container: {
        center: true,
        padding: {
          DEFAULT: '1.5rem',
          md: '2.5rem',
        },
      },
      fontSize: {
        xs: '13px',
      },
      fontFamily: {
        sans: ['var(--font-sans)', ...fontFamily.sans],
      },
      colors: {
        // Japahub teal — primary button / accent
        '@purple': {
          400: '#1F9684', // darker hover
          500: '#27BBA5', // primary
        },
        // Japahub teal/green scale (kept under the @blue name so existing
        // classes re-theme without renaming): surfaces, chips, text, headings
        '@blue': {
          100: '#F4FBFA', // body background (light mint)
          200: '#E9F8F6', // light chip bg / button label text
          300: '#D4F1ED', // chip hover
          400: '#7DD6C9',
          500: '#1F9684', // chip text / selected chip / btn-blue
          700: '#082521', // dark hover
          800: '#082521', // headings (deep green)
          900: '#104B42', // dark surfaces (sorting bar, roadmap header, btn-darkBlue)
        },
        '@gray': '#3F3F3F', // body text
        '@red': {
          400: '#FF5C74',
          500: '#DE0028', // error / delete
        },
        ...statusColors,
      },
      borderRadius: {
        dlg: '10px',
      },
      boxShadow: {
        blue: '0 10px 40px -7px rgba(8, 37, 33, 0.15)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
export default config
