// Zen Buddy: the default profile picture for customers who have not added a
// photo. A small face drawn from the user's id, so the same person always
// gets the same buddy. Every buddy wears the Zenerlink bolt as a pin.

const BACKGROUNDS = ['#F3E6D3', '#FAD9C1', '#D6E5D0', '#D3E3F1', '#E2D9F0', '#F6E7B0', '#F4D3D8', '#CDEBE1'];
// Weighted towards the skin tones of most of our customers.
const SKINS = ['#4A2C17', '#5C3418', '#6B3F1D', '#7E4A22', '#8D5524', '#A86B3C', '#C68642', '#E0AC69'];
const HAIRS = ['#151515', '#151515', '#151515', '#2E1E12', '#4A3020'];
const WRAPS = ['#C2410C', '#0F766E', '#7C3AED', '#B45309', '#BE185D', '#1D4ED8'];
const SHIRTS = ['#1F2937', '#334155', '#0F766E', '#9A3412', '#3F3F46', '#1E3A8A', '#065F46'];
const BOLT = '#E0A526';
const INK = '#111111';

type Hair = 'fade' | 'afro' | 'puffs' | 'gele' | 'lowcut' | 'curls' | 'locs' | 'beanie';
const STYLES: Hair[] = ['fade', 'afro', 'puffs', 'gele', 'lowcut', 'curls', 'locs', 'beanie'];

// FNV-1a, then a small generator so each choice draws fresh bits.
function rng(seed: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
    h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)]!;

function hairBehind(style: Hair, hair: string, wrap: string) {
  switch (style) {
    case 'afro':
      return `<circle cx="32" cy="24" r="19.5" fill="${hair}"/><circle cx="17" cy="30" r="7" fill="${hair}"/><circle cx="47" cy="30" r="7" fill="${hair}"/>`;
    case 'puffs':
      return `<circle cx="18.5" cy="13.5" r="7.5" fill="${hair}"/><circle cx="45.5" cy="13.5" r="7.5" fill="${hair}"/>`;
    case 'locs':
      return [16.5, 19.5, 44.5, 47.5].map((x) => `<rect x="${x - 1.8}" y="22" width="3.6" height="${x < 30 ? 20 : 20}" rx="1.8" fill="${hair}"/>`).join('');
    case 'gele':
      // The gele's folded fan, standing up behind the wrap.
      return (
        `<path d="M24 14 Q27 1 39 2.5 Q51 4 50 15 Q44 9 37 12 Q31 8 24 14Z" fill="${wrap}"/>` +
        `<path d="M30 11 Q34 4.5 42 5.5 M35 12 Q40 7.5 47 9.5" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="1.1" stroke-linecap="round"/>`
      );
    default:
      return '';
  }
}

function hairFront(style: Hair, hair: string, wrap: string, shirt: string) {
  const cap = `M17 29 Q16 12 32 12 Q48 12 47 29 Q45 20 32 19.5 Q19 20 17 29Z`;
  switch (style) {
    case 'fade':
      return `<path d="M17.5 27 Q17 11.5 32 11.5 Q47 11.5 46.5 27 Q44 21.5 38 21 Q35 17.5 32 18.5 Q24 18 17.5 27Z" fill="${hair}"/>`;
    case 'lowcut':
      return `<path d="${cap}" fill="${hair}" opacity=".55"/>`;
    case 'afro':
      return `<path d="M17 27 Q20 17 32 17.5 Q44 17 47 27 Q45 15 32 14 Q19 15 17 27Z" fill="${hair}"/>`;
    case 'puffs':
      return `<path d="${cap}" fill="${hair}"/><path d="M32 12.5 V19" stroke="rgba(255,255,255,.18)" stroke-width="1"/>`;
    case 'curls':
      return (
        `<path d="${cap}" fill="${hair}"/>` +
        [
          [19, 19],
          [24, 14.5],
          [30, 12.5],
          [36, 12.8],
          [41.5, 15],
          [45.5, 19.5],
        ]
          .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${hair}"/>`)
          .join('')
      );
    case 'locs':
      return `<path d="${cap}" fill="${hair}"/>`;
    case 'gele':
      return (
        `<path d="M15.5 28 Q13.5 10 32 9.5 Q50.5 10 48.5 28 Q44 19.5 32 19.5 Q20 19.5 15.5 28Z" fill="${wrap}"/>` +
        `<path d="M19 21 Q32 13 45 21" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1.2" stroke-linecap="round"/>` +
        `<path d="M22 15.5 Q32 9.5 42 15.5" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.2" stroke-linecap="round"/>`
      );
    case 'beanie':
      return (
        `<path d="M16 27 Q15 9.5 32 9.5 Q49 9.5 48 27Z" fill="${shirt}"/>` +
        `<rect x="15" y="23.5" width="34" height="5.5" rx="2.75" fill="${shirt}"/>` +
        `<rect x="15" y="23.5" width="34" height="5.5" rx="2.75" fill="rgba(255,255,255,.14)"/>` +
        `<circle cx="32" cy="9" r="3" fill="${shirt}"/>`
      );
  }
}

function eyes(kind: number) {
  const dot = (x: number) => `<ellipse cx="${x}" cy="32" rx="1.9" ry="2.3" fill="${INK}"/><circle cx="${x + 0.7}" cy="31.2" r=".65" fill="#fff"/>`;
  const happy = (x: number) => `<path d="M${x - 2.4} 32.6 Q${x} 29.8 ${x + 2.4} 32.6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  if (kind === 0) return dot(26) + dot(38);
  if (kind === 1) return happy(26) + happy(38);
  return dot(26) + happy(38);
}

function mouth(kind: number) {
  if (kind === 0) return `<path d="M27.5 38.5 Q32 42.5 36.5 38.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`;
  if (kind === 1) return `<path d="M27 37.6 Q32 44.5 37 37.6Z" fill="${INK}"/><path d="M28.4 38.2 H35.6 Q35 39.6 32 39.6 Q29 39.6 28.4 38.2Z" fill="#fff"/>`;
  return `<path d="M29.5 39 Q32 40.8 34.5 39" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
}

export function buddySvg(seed: string): string {
  const r = rng(seed || 'zenerlink');
  const bg = pick(r, BACKGROUNDS);
  const skin = pick(r, SKINS);
  const hair = pick(r, HAIRS);
  const wrap = pick(r, WRAPS);
  const shirt = pick(r, SHIRTS);
  const style = pick(r, STYLES);
  const eye = Math.floor(r() * 3);
  const mth = Math.floor(r() * 3);
  const glasses = r() < 0.22;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    `<rect width="64" height="64" fill="${bg}"/>`,
    // Shoulders, neck and the bolt pin.
    `<path d="M8 64 Q9 49 24 47 H40 Q55 49 56 64Z" fill="${shirt}"/>`,
    `<path d="M27.5 41 H36.5 V48.5 Q32 51.5 27.5 48.5Z" fill="${skin}"/>`,
    `<path d="M27.5 46.5 Q32 49 36.5 46.5 V48.5 Q32 51.5 27.5 48.5Z" fill="rgba(0,0,0,.14)"/>`,
    `<path d="M44.6 52 L41.2 57.2 H43.6 L42.4 61 L46.2 55.4 H43.8 Z" fill="${BOLT}"/>`,
    hairBehind(style, hair, wrap),
    // Ears and head.
    `<circle cx="17.3" cy="32" r="3.2" fill="${skin}"/><circle cx="46.7" cy="32" r="3.2" fill="${skin}"/>`,
    `<ellipse cx="32" cy="30.5" rx="14.8" ry="16" fill="${skin}"/>`,
    hairFront(style, hair, wrap, shirt),
    `<circle cx="22.8" cy="37" r="2.6" fill="#FF7A6B" opacity=".2"/><circle cx="41.2" cy="37" r="2.6" fill="#FF7A6B" opacity=".2"/>`,
    eyes(eye),
    mouth(mth),
    glasses
      ? `<g fill="rgba(255,255,255,.12)" stroke="${INK}" stroke-width="1.3"><circle cx="26" cy="32" r="4.6"/><circle cx="38" cy="32" r="4.6"/></g><path d="M30.6 31.6 Q32 30.6 33.4 31.6" fill="none" stroke="${INK}" stroke-width="1.3"/>`
      : '',
    `</svg>`,
  ].join('');
}

export const buddyUrl = (seed: string) => `data:image/svg+xml;utf8,${encodeURIComponent(buddySvg(seed))}`;
