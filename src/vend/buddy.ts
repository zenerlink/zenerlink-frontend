// Zen Buddy: the default profile picture for customers who have not added a
// photo. A small Nigerian face drawn from the user's tag or id, so the same
// person always gets the same buddy, in Ankara, agbada or dashiki, with the
// Zenerlink bolt as a pin. We don't know a customer's gender, so every look
// is unisex: no earrings, beads, gele, caps or styles read as men's or women's.

// Sand, clay, ochre, adire indigo and a green nod to the flag.
const BACKGROUNDS = ['#F2DCC0', '#EBCDB4', '#F4E2AE', '#D9E6D2', '#CFE6D8', '#D6DCEC', '#EAD3C8', '#F1DFD0'];
// Weighted towards the skin tones of most of our customers.
const SKINS = ['#3F2414', '#4A2C17', '#5C3418', '#6B3F1D', '#7E4A22', '#8D5524', '#A86B3C', '#C68642'];
const HAIRS = ['#141414', '#141414', '#141414', '#2B1B10', '#3D2717'];
// Cloth: indigo, adire blue, green, burgundy, ochre, teal, purple, black.
const CLOTH = ['#1E3A8A', '#25306B', '#0B6B3A', '#7F1D1D', '#B7791F', '#0F766E', '#5B21B6', '#1F1F1F', '#9A3412'];
const PRINT = ['#F59E0B', '#FDE68A', '#EF4444', '#34D399', '#F472B6', '#FFFFFF', '#FB923C'];
const BOLT = '#E0A526';
const INK = '#111111';

type Head = 'afro' | 'fade' | 'lowcut' | 'locs' | 'cornrows';
const HEADS: Head[] = ['afro', 'fade', 'lowcut', 'locs', 'cornrows'];
type Outfit = 'ankara' | 'agbada' | 'dashiki';
const OUTFITS: Outfit[] = ['ankara', 'agbada', 'dashiki'];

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

const SHIRT = 'M8 64 Q9 49 24 47 H40 Q55 49 56 64Z';
// The top of the head, where hair sits.
const CAP = 'M17 29 Q16 12 32 12 Q48 12 47 29 Q45 20 32 19.5 Q19 20 17 29Z';

function outfit(kind: Outfit, cloth: string, print: string) {
  if (kind === 'ankara') {
    // Wax print: big dots with small ones between, clipped to the shirt.
    return (
      `<defs><clipPath id="s"><path d="${SHIRT}"/></clipPath>` +
      `<pattern id="a" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="${print}"/><circle cx="3.5" cy="3.5" r=".8" fill="${cloth}"/><circle cx="0" cy="0" r=".9" fill="${print}"/><circle cx="7" cy="7" r=".9" fill="${print}"/></pattern></defs>` +
      `<path d="${SHIRT}" fill="${cloth}"/><rect x="0" y="44" width="64" height="20" fill="url(#a)" clip-path="url(#s)"/>`
    );
  }
  if (kind === 'agbada') {
    // Kaftan with an embroidered neckline and a stitched line down the front.
    return (
      `<path d="${SHIRT}" fill="${cloth}"/>` +
      `<path d="M24.5 47.5 Q32 59 39.5 47.5" fill="none" stroke="${print}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="M26.5 48 Q32 56 37.5 48" fill="none" stroke="${print}" stroke-width=".8" stroke-dasharray="1 1.2" stroke-linecap="round"/>` +
      `<path d="M32 56 V64" stroke="${print}" stroke-width="1.1" stroke-dasharray="1.4 1.2"/>`
    );
  }
  // Dashiki: a patterned V-collar.
  return (
    `<path d="${SHIRT}" fill="${cloth}"/>` +
    `<path d="M23.5 47 L32 59 L40.5 47Z" fill="${print}"/>` +
    `<path d="M26 47.5 L32 56 L38 47.5" fill="none" stroke="${cloth}" stroke-width="1.1"/>` +
    `<path d="M28.6 49 L32 53.5 L35.4 49" fill="none" stroke="${cloth}" stroke-width=".8" stroke-dasharray="1 .9"/>`
  );
}

function behind(head: Head, hair: string) {
  if (head === 'afro') return `<circle cx="32" cy="24" r="19.5" fill="${hair}"/><circle cx="17" cy="30" r="7" fill="${hair}"/><circle cx="47" cy="30" r="7" fill="${hair}"/>`;
  if (head === 'locs') return [16.5, 19.5, 44.5, 47.5].map((x) => `<rect x="${x - 1.8}" y="22" width="3.6" height="20" rx="1.8" fill="${hair}"/>`).join('');
  return '';
}

function front(head: Head, hair: string) {
  const shine = 'rgba(255,255,255,.16)';
  switch (head) {
    case 'fade':
      return `<path d="M17.5 27 Q17 11.5 32 11.5 Q47 11.5 46.5 27 Q44 21.5 38 21 Q35 17.5 32 18.5 Q24 18 17.5 27Z" fill="${hair}"/>`;
    case 'lowcut':
      return `<path d="${CAP}" fill="${hair}" opacity=".55"/>`;
    case 'afro':
      return `<path d="M17 27 Q20 17 32 17.5 Q44 17 47 27 Q45 15 32 14 Q19 15 17 27Z" fill="${hair}"/>`;
    case 'locs':
      return `<path d="${CAP}" fill="${hair}"/>`;
    case 'cornrows':
      return (
        `<path d="${CAP}" fill="${hair}"/>` +
        [22, 27, 32, 37, 42].map((x) => `<path d="M${x} ${x === 32 ? 19.5 : 20.5} Q${x + (x - 32) * 0.15} 15 ${x + (x - 32) * 0.3} 12" fill="none" stroke="${shine}" stroke-width="1"/>`).join('')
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
  const cloth = pick(r, CLOTH);
  let print = pick(r, PRINT);
  if (print === cloth) print = '#FDE68A';
  const head = pick(r, HEADS);
  const dress = pick(r, OUTFITS);
  const eye = Math.floor(r() * 3);
  const mth = Math.floor(r() * 3);
  const glasses = r() < 0.15;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">`,
    `<rect width="64" height="64" fill="${bg}"/>`,
    outfit(dress, cloth, print),
    // Neck, its shadow, and the bolt pin.
    `<path d="M27.5 41 H36.5 V48.5 Q32 51.5 27.5 48.5Z" fill="${skin}"/>`,
    `<path d="M27.5 46.5 Q32 49 36.5 46.5 V48.5 Q32 51.5 27.5 48.5Z" fill="rgba(0,0,0,.14)"/>`,
    `<path d="M46.6 52 L43.2 57.2 H45.6 L44.4 61 L48.2 55.4 H45.8 Z" fill="${BOLT}" stroke="rgba(0,0,0,.25)" stroke-width=".4"/>`,
    behind(head, hair),
    `<circle cx="17.3" cy="32" r="3.2" fill="${skin}"/><circle cx="46.7" cy="32" r="3.2" fill="${skin}"/>`,
    `<ellipse cx="32" cy="30.5" rx="14.8" ry="16" fill="${skin}"/>`,
    front(head, hair),
    `<circle cx="22.8" cy="37" r="2.6" fill="#FF7A6B" opacity=".18"/><circle cx="41.2" cy="37" r="2.6" fill="#FF7A6B" opacity=".18"/>`,
    eyes(eye),
    mouth(mth),
    glasses
      ? `<g fill="rgba(255,255,255,.12)" stroke="${INK}" stroke-width="1.3"><circle cx="26" cy="32" r="4.6"/><circle cx="38" cy="32" r="4.6"/></g><path d="M30.6 31.6 Q32 30.6 33.4 31.6" fill="none" stroke="${INK}" stroke-width="1.3"/>`
      : '',
    `</svg>`,
  ].join('');
}

export const buddyUrl = (seed: string) => `data:image/svg+xml;utf8,${encodeURIComponent(buddySvg(seed))}`;
