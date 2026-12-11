// Search and sharing data for the public site. Used by the app (page titles
// while navigating) and by scripts/prerender.ts (static HTML per page, the
// sitemap and structured data), so both always agree.

export const SITE_URL = 'https://www.zenerlink.ng';
export const SITE_NAME = 'Zenerlink';
export const COMPANY = 'Zieon Energies Ltd';
export const COMPANY_RC = '9519634';
export const SUPPORT_EMAIL = 'support@zenerlink.ng';
export const SLOGAN = 'Every Bill. One Link.';
export const X_HANDLE = 'zenerlinkng';
export const X_URL = `https://x.com/${X_HANDLE}`;
export const LINKEDIN_URL = 'https://www.linkedin.com/company/zenerlinkng';
export const INSTAGRAM_URL = 'https://www.instagram.com/zenerlinkng';
// The Telegram bot: buy electricity and get help in the chat.
export const TELEGRAM_HANDLE = 'ZenerlinkBot';
export const TELEGRAM_URL = `https://t.me/${TELEGRAM_HANDLE}`;

export type DiscoSeo = {
  code: string; // provider code used by the API
  slug: string; // /electricity/<slug>
  name: string; // common name
  legal: string; // full company name
  areas: string; // states and areas served
};

export const DISCOS: DiscoSeo[] = [
  { code: 'IKEDC', slug: 'ikeja-electric', name: 'Ikeja Electric (IKEDC)', legal: 'Ikeja Electricity Distribution Company', areas: 'Lagos (Ikeja, Ikorodu, Alimosho, Oshodi and the mainland north)' },
  { code: 'EKEDC', slug: 'eko-electricity', name: 'Eko Electricity (EKEDC)', legal: 'Eko Electricity Distribution Company', areas: 'Lagos (Lagos Island, Lekki, Ajah, Ojo, Festac and the south) and parts of Ogun' },
  { code: 'AEDC', slug: 'abuja-electricity', name: 'Abuja Electricity (AEDC)', legal: 'Abuja Electricity Distribution Company', areas: 'FCT Abuja, Niger, Kogi and Nasarawa' },
  { code: 'IBEDC', slug: 'ibadan-electricity', name: 'Ibadan Electricity (IBEDC)', legal: 'Ibadan Electricity Distribution Company', areas: 'Oyo, Ogun, Osun, Kwara and parts of Niger, Ekiti and Kogi' },
  { code: 'EEDC', slug: 'enugu-electricity', name: 'Enugu Electricity (EEDC)', legal: 'Enugu Electricity Distribution Company', areas: 'Enugu, Anambra, Imo, Ebonyi and Abia' },
  { code: 'PHED', slug: 'port-harcourt-electricity', name: 'Port Harcourt Electricity (PHED)', legal: 'Port Harcourt Electricity Distribution Company', areas: 'Rivers, Bayelsa, Cross River and Akwa Ibom' },
  { code: 'KEDCO', slug: 'kano-electricity', name: 'Kano Electricity (KEDCO)', legal: 'Kano Electricity Distribution Company', areas: 'Kano, Katsina and Jigawa' },
  { code: 'KEDC', slug: 'kaduna-electric', name: 'Kaduna Electric (KAEDCO)', legal: 'Kaduna Electricity Distribution Company', areas: 'Kaduna, Kebbi, Sokoto and Zamfara' },
  { code: 'JED', slug: 'jos-electricity', name: 'Jos Electricity (JED)', legal: 'Jos Electricity Distribution Company', areas: 'Plateau, Bauchi, Benue and Gombe' },
  { code: 'BEDC', slug: 'benin-electricity', name: 'Benin Electricity (BEDC)', legal: 'Benin Electricity Distribution Company', areas: 'Edo, Delta, Ondo and Ekiti' },
  { code: 'YEDC', slug: 'yola-electricity', name: 'Yola Electricity (YEDC)', legal: 'Yola Electricity Distribution Company', areas: 'Adamawa, Taraba, Borno and Yobe' },
  { code: 'ABA', slug: 'aba-power', name: 'Aba Power', legal: 'Aba Power Limited Electric', areas: 'Aba and surrounding areas in Abia' },
];

export const discoBySlug = (slug: string) => DISCOS.find((d) => d.slug === slug);
export const discoByCode = (code: string) => DISCOS.find((d) => d.code === code);

export type PageSeo = { path: string; title: string; description: string };

export const HOME: PageSeo = {
  path: '/',
  title: 'Zenerlink | Buy Prepaid Electricity Tokens Online in Nigeria',
  description:
    'Buy prepaid electricity tokens for every Nigerian DisCo, from IKEDC to AEDC and PHED. Pay by bank transfer or wallet and get your token in seconds.',
};

export const ELECTRICITY: PageSeo = {
  path: '/electricity',
  title: 'Buy Electricity for Any DisCo in Nigeria | Zenerlink',
  description:
    'Recharge any prepaid meter online: Ikeja, Eko, Abuja, Ibadan, Enugu, Port Harcourt, Kano, Kaduna, Jos, Benin, Yola and Aba. Pay by transfer or wallet.',
};

export const LOGIN: PageSeo = {
  path: '/login',
  title: 'Sign in | Zenerlink',
  description: 'Sign in to Zenerlink to buy electricity, fund your wallet, see your saved meters and find every token you have bought.',
};

export const discoPage = (d: DiscoSeo): PageSeo => {
  const short = d.name.match(/\(([^)]+)\)/)?.[1] ?? d.name;
  return {
    path: `/electricity/${d.slug}`,
    title: `Buy ${short} Prepaid Electricity Token Online | Zenerlink`,
    // Under ~155 characters so Google shows it whole: the areas only when they fit.
    description: ((base) => (base.length + d.areas.length + 10 <= 155 ? `${base} Serving ${d.areas}.` : base))(
      `Recharge your ${d.name} prepaid meter online. Pay by bank transfer or wallet and get your ${short} token in seconds.`,
    ),
  };
};

export const FAQS: [string, string][] = [
  ['What is Zenerlink?', 'Zenerlink is a Nigerian app for buying prepaid electricity online, made by Zieon Energies Ltd (RC 9519634) in Abuja. Recharge any meter on any DisCo, including Ikeja, Eko, Abuja, Ibadan and Port Harcourt, and get your token in seconds at zenerlink.ng.'],
  ['Is Zenerlink the same as GenerLink?', 'No. Zenerlink, spelt with a Z, is a Nigerian electricity vending app at zenerlink.ng. GenerLink is an unrelated American generator transfer switch.'],
  ['Which meters can I recharge?', 'Any prepaid (and postpaid) meter on the DisCos listed on this page. Enter the meter number and we confirm the name on it with your DisCo before you pay.'],
  ['How fast is my token?', 'Usually seconds after payment. If your DisCo is slow the order shows as delayed and we keep trying. You are never charged twice, and failed purchases are refunded.'],
  ['How do I pay?', 'By bank transfer from any bank app, or from your Zenerlink wallet in one tap.'],
  ['Why are my units different from the estimate?', 'Your DisCo calculates the final units from your tariff band. The units on your receipt are the DisCo’s own figure.'],
  ['Can I pay for someone else’s meter?', 'Yes. Enter their meter number, or scan the QR sticker on their meter. We show the name on the meter before you pay.'],
];

// Sets the tab title and description while the app navigates.
export function applyPageSeo(p: PageSeo) {
  if (typeof document === 'undefined') return;
  document.title = p.title;
  const set = (sel: string, attr: string, value: string) => document.querySelector(sel)?.setAttribute(attr, value);
  set('meta[name="description"]', 'content', p.description);
  set('link[rel="canonical"]', 'href', SITE_URL + p.path);
  set('meta[property="og:title"]', 'content', p.title);
  set('meta[property="og:description"]', 'content', p.description);
  set('meta[property="og:url"]', 'content', SITE_URL + p.path);
}
