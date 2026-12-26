// Where a visitor came from, kept from their first visit and sent with the
// sign-up, so ads can be judged by sign-ups and buyers (ops Accounts page).
// Ad links carry ?utm_source=meta&utm_campaign=buy-in-seconds.

export type SignupSource = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  referrer?: string;
  landing?: string;
};

const KEY = 'zl.src';

// captureAttribution runs once on load. The first visit with a source wins.
export function captureAttribution() {
  try {
    if (localStorage.getItem(KEY)) return;
    const q = new URLSearchParams(window.location.search);
    const src: SignupSource = {};
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const) {
      const v = q.get(k)?.trim();
      if (v) src[k] = v.slice(0, 100);
    }
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname && !host.endsWith('.zenerlink.ng') && host !== 'zenerlink.ng') src.referrer = host;
    }
    if (!src.utm_source && !src.referrer) return;
    src.landing = window.location.pathname.slice(0, 100);
    localStorage.setItem(KEY, JSON.stringify(src));
  } catch {
    // Storage blocked: nothing is recorded.
  }
}

export function signupSource(): SignupSource | undefined {
  try {
    const v = localStorage.getItem(KEY);
    return v ? (JSON.parse(v) as SignupSource) : undefined;
  } catch {
    return undefined;
  }
}
