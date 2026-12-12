import type { Config } from 'tailwindcss';

// Colours are CSS variables (space-separated RGB channels) so a tenant's
// branding from GET /v1/branding re-skins the app at runtime. Defaults in
// src/styles/index.css are the Zenerlink palette.
const v = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Satoshi', 'Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        // The ink colour: white on dark, near-black on light (see index.css).
        white: v('--zl-white'),
        // Fixed light-page colours that never flip with the theme (/business).
        ink: 'rgb(17 17 17 / <alpha-value>)',
        paper: 'rgb(255 255 255 / <alpha-value>)',
        zener: {
          gold: v('--zener-gold'),
          black: v('--zener-black'),
          surface: v('--zener-surface'),
          panel: v('--zener-panel'),
          border: v('--zener-border'),
          success: v('--zener-success'),
          danger: v('--zener-danger'),
          warn: v('--zener-warn'), // yellow on dark, deep amber on light
        },
      },
      boxShadow: {
        gold: '0 0 0 1px rgb(var(--zener-gold) / 0.22), var(--zl-shadow)',
      },
    },
  },
  plugins: [],
} satisfies Config;
