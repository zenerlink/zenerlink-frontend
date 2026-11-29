// zenerlink.com/@ada: the app page with link-preview tags for that customer,
// so a shared tag shows "Buy electricity for Ada O." on WhatsApp. The page
// itself is the normal app, which reads the tag from the URL.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const PRODUCTION_HOSTS = ['zenerlink.com', 'www.zenerlink.com'];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let template;
const page = () => (template ??= readFileSync(join(process.cwd(), 'dist', 'index.html'), 'utf8'));

async function lookup(api, username) {
  try {
    const r = await fetch(`${api}/v1/public/tags/${encodeURIComponent(username)}`, {
      headers: { 'X-Tenant': 'zenerlink' },
      signal: AbortSignal.timeout(2500),
    });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  const host = String(req.headers.host ?? '');
  const username = String(req.query.u ?? '').toLowerCase();
  const api = PRODUCTION_HOSTS.includes(host) ? 'https://api.zenerlink.com' : 'https://zieon-api.198.199.65.142.sslip.io';
  const t = /^[a-z0-9_]{3,20}$/.test(username) ? await lookup(api, username) : null;

  let html = page();
  const url = `https://${host}/@${username}`;
  const title = t ? `Buy electricity for ${t.name}${t.verified ? ' ✓' : ''} (@${t.username}) | Zenerlink` : `@${username} | Zenerlink`;
  const desc = t
    ? `Pay for ${t.name}’s ${t.provider_name.replace(/\s+electric(ity)?(\s+distribution(\s+company)?)?$/i, '')} electricity in seconds. Their meter number stays private.`
    : 'Buy prepaid electricity tokens for every Nigerian DisCo in seconds.';
  html = html
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${esc(url)}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${esc(url)}`)
    // People's pages stay out of search results.
    .replace('</head>', '<meta name="robots" content="noindex" />\n  </head>');

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
  res.status(200).send(html);
}
