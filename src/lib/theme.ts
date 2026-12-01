import type { Branding, Theme } from './api';

// Maps tenant theme tokens onto the CSS variables consumed by tailwind.config.ts.
const tokenToVar: Record<keyof Theme, string> = {
  primary: '--zener-gold',
  secondary: '--zener-secondary',
  background: '--zener-black',
  surface: '--zener-surface',
  panel: '--zener-panel',
  border: '--zener-border',
  success: '--zener-success',
  danger: '--zener-danger',
  text: '--zener-text',
  text_muted: '--zener-muted',
};

const channels = (hex: string) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

// Zenerlink's own gold; light mode uses a darker gold of its own for contrast
// on white, so only another tenant's primary carries over to light mode.
const DEFAULT_PRIMARY = '#c8823a';

// A tenant's theme is a dark palette, so it applies in dark mode (and to
// .theme-dark pages); light mode keeps the flat white palette in index.css.
export function applyBranding(b: Branding) {
  const decls: string[] = [];
  for (const [token, cssVar] of Object.entries(tokenToVar)) {
    const value = b.theme[token as keyof Theme];
    const rgb = value ? channels(value) : null;
    if (rgb) decls.push(`${cssVar}: ${rgb};`);
  }
  const bg = b.theme.background ? channels(b.theme.background) : null;
  if (bg) decls.push(`--zener-background: ${bg};`);
  const primary = b.theme.primary ? channels(b.theme.primary) : null;
  const lightPrimary =
    primary && b.theme.primary!.toLowerCase() !== DEFAULT_PRIMARY ? `:root { --zener-gold: ${primary}; }` : '';
  const css =
    `@media (prefers-color-scheme: dark) { :root { ${decls.join(' ')} } }\n` +
    `@media (prefers-color-scheme: light) { ${lightPrimary} }\n` +
    `.theme-dark { ${decls.join(' ')} }`;
  let el = document.getElementById('tenant-theme') as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement('style');
    el.id = 'tenant-theme';
    document.head.appendChild(el);
  }
  el.textContent = css;
  if (b.theme.primary) document.documentElement.style.setProperty('--zener-gold-hex', b.theme.primary);
  // Keep page titles (they carry search keywords); only a white-label brand
  // whose name is not already in the title gets it set.
  if (!document.title.includes(b.display_name)) document.title = b.display_name;
}
