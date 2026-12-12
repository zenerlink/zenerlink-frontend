import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Building2, Check, ChevronDown, Clock, Eye, EyeOff, LifeBuoy, Loader2, Lock, LogOut, Menu, MessageSquareText, Receipt, Smartphone, Store, TrendingUp, UserRound, Users, Wallet, X, XCircle, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { discoLogo } from '../assets/discos';
import { ApiError, api, business, type BusinessApplication, type User } from '../lib/api';
import { SLOGAN, applyPageSeo } from '../seo/site';
import { BUSINESS, BUSINESS_FAQS, BUSINESS_FEATURES, BUSINESS_FOR, BUSINESS_HERO, BUSINESS_STEPS, BUSINESS_TYPES, BUSINESS_URL, NIGERIAN_STATES } from '../seo/business';
import { BUSINESS_MENU } from './Landing';
import { Wordmark } from './kit';
import type { Nav } from './links';

// ---------------------------------------------------------------------------
// zenerlink.ng/business: what Zenerlink Business is, with the way in to the
// agent site (business.zenerlink.ng).
// ---------------------------------------------------------------------------

export function BusinessLanding({ nav, signedIn }: { nav: Nav; signedIn: boolean }) {
  useEffect(() => applyPageSeo(BUSINESS), []);
  // Fixed light colours (ink on paper): this page is light whatever the
  // device theme, so it avoids the theme-following "white" colour.
  const gold = 'inline-flex h-12 items-center gap-2 rounded-xl bg-zener-gold px-6 text-[15px] font-bold text-paper shadow-sm transition hover:brightness-110';
  const outline = 'inline-flex h-12 items-center gap-2 rounded-xl border border-ink/[0.12] bg-paper px-6 text-[15px] font-bold text-ink transition hover:border-ink/35';
  return (
    <div className="min-h-screen bg-paper text-ink [color-scheme:light]">
      <LightNav nav={nav} signedIn={signedIn} />

      {/* Hero: the pitch, then the agent dashboard. */}
      <section className="overflow-hidden bg-gradient-to-b from-[#fbf3e6] to-[#fdfaf4]">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-32 sm:px-8 lg:pb-24 lg:pt-40">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink/[0.1] bg-paper px-3.5 py-1.5 text-[13px] font-semibold text-ink/80">
              <Store size={14} className="text-zener-gold" /> Zenerlink Business
            </span>
            <h1 className="mt-6 text-[42px] font-bold leading-[1.04] tracking-tight sm:text-[58px] lg:text-[68px]">{BUSINESS_HERO.heading}</h1>
            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-7 text-ink/60">{BUSINESS_HERO.body}</p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a href={`${BUSINESS_URL}/signup`} className={gold}>
                Become an agent <ArrowRight size={17} />
              </a>
              <a href={`${BUSINESS_URL}/login`} className={outline}>
                Agent sign in
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-ink/65">
              {['Free to join', 'Every DisCo', 'Tokens by SMS', 'Works in your browser'].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Check size={15} className="text-zener-gold" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <DashboardPreview />
        </div>
      </section>

      {/* Who it's for */}
      <section className="border-y border-ink/[0.06] bg-paper">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 sm:px-8 lg:grid-cols-4">
          {WHO.map(([Icon, t, d]) => (
            <div key={t} className="flex items-start gap-3 py-7 pr-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fbf3e6] text-zener-gold">
                <Icon size={19} />
              </span>
              <span>
                <span className="block text-[15px] font-semibold">{t}</span>
                <span className="mt-0.5 block text-[13px] leading-5 text-ink/55">{d}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section>
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-zener-gold">How it works</p>
          <h2 className="mt-3 max-w-xl text-[34px] font-bold leading-[1.1] tracking-tight sm:text-[42px]">Start selling in three steps.</h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {BUSINESS_STEPS.map(([t, d], i) => (
              <li key={t} className="rounded-2xl border border-ink/[0.07] bg-[#fdfaf4] p-7">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-[15px] font-bold text-paper">{i + 1}</span>
                <p className="mt-5 text-[19px] font-semibold">{t}</p>
                <p className="mt-2 text-[15px] leading-7 text-ink/60">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* What agents get */}
      <section className="bg-[#fdfaf4]">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-zener-gold">What you get</p>
          <h2 className="mt-3 max-w-xl text-[34px] font-bold leading-[1.1] tracking-tight sm:text-[42px]">Everything you need to serve customers fast.</h2>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BUSINESS_FEATURES.map(([t, d], i) => {
              const Icon = FEATURE_ICONS[i] ?? Zap;
              return (
                <div key={t} className="rounded-2xl border border-ink/[0.07] bg-paper p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#fbf3e6] text-zener-gold">
                    <Icon size={20} />
                  </span>
                  <p className="mt-5 text-[17px] font-semibold">{t}</p>
                  <p className="mt-1.5 text-[15px] leading-6 text-ink/60">{d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What you need */}
      <section>
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-zener-gold">Getting started</p>
            <h2 className="mt-3 max-w-md text-[34px] font-bold leading-[1.1] tracking-tight sm:text-[42px]">What you need to start.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-7 text-ink/60">No machine to buy and no shop fit-out. If you can use a banking app, you can sell electricity with Zenerlink.</p>
          </div>
          <ul className="divide-y divide-ink/[0.07] rounded-2xl border border-ink/[0.07]">
            {NEEDS.map(([t, d]) => (
              <li key={t} className="flex items-start gap-4 p-5">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-zener-gold text-paper">
                  <Check size={14} strokeWidth={3} />
                </span>
                <span>
                  <span className="block text-[16px] font-semibold">{t}</span>
                  <span className="mt-0.5 block text-[14px] text-ink/55">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Questions */}
      <section className="bg-[#fdfaf4]">
        <div className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
          <h2 className="text-[30px] font-bold tracking-tight sm:text-[38px]">Questions agents ask</h2>
          <div className="mt-8 space-y-3">
            {BUSINESS_FAQS.map(([q, a]) => (
              <details key={q} className="group rounded-2xl border border-ink/[0.07] bg-paper px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold">
                  {q}
                  <ChevronDown size={17} className="shrink-0 text-ink/40 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-[15px] leading-7 text-ink/60">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call */}
      <section className="px-5 py-20 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 rounded-3xl bg-ink px-8 py-14 text-paper sm:px-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="max-w-xl text-[32px] font-bold leading-[1.1] tracking-tight sm:text-[40px]">Turn your shop or POS into an electricity point.</h2>
            <p className="mt-3 text-[16px] text-paper/60">Free to join. We’re onboarding our first agents now.</p>
          </div>
          <a href={`${BUSINESS_URL}/signup`} className={gold}>
            Become an agent <ArrowRight size={17} />
          </a>
        </div>
      </section>

      <LightFooter nav={nav} />
    </div>
  );
}

const WHO: [LucideIcon, string, string][] = [
  [Smartphone, 'POS operators', 'Add electricity to the services you already offer.'],
  [Store, 'Shops and supermarkets', 'Bring customers in every time their light runs low.'],
  [Zap, 'Electricity vendors', 'Every DisCo, no float spread across many apps.'],
  [Building2, 'Estate offices', 'Sell tokens to residents from your office.'],
];

const FEATURE_ICONS: LucideIcon[] = [Zap, BadgeCheck, MessageSquareText, TrendingUp, Receipt, LifeBuoy];

const NEEDS: [string, string][] = [
  ['A phone or laptop', 'Sell from the browser. No POS machine needed.'],
  ['Your business name and location', 'So customers and our team know where you sell.'],
  ['A Nigerian phone number', 'For your account and to reach you about sales.'],
  ['Your BVN or a valid ID', 'We may ask for it before you start selling, to keep everyone safe.'],
];

// The agent dashboard (business.zenerlink.ng), drawn in a browser window.
// Figures are an illustration, not quoted rates.
function DashboardPreview() {
  const nav: [LucideIcon, string, boolean][] = [
    [Zap, 'Sell', true],
    [Receipt, 'Sales', false],
    [Wallet, 'Wallet', false],
    [Users, 'Customers', false],
    [TrendingUp, 'Earnings', false],
  ];
  const sales: [string, string, string, string][] = [
    ['AEDC', '0213 2407 5400', 'CHUKWUEMEKA OBI', '₦5,000'],
    ['IKEDC', '4501 9920 1187', 'FOLAKE ADEYEMI', '₦10,000'],
    ['EKEDC', '0101 3389 1189', 'IBRAHIM SANI', '₦3,000'],
    ['AEDC', '9530 0492 0237', 'GRACE EZE', '₦20,000'],
  ];
  return (
    <div className="mx-auto mt-16 max-w-5xl">
      <div className="overflow-hidden rounded-2xl border border-ink/[0.08] bg-paper shadow-[0_40px_100px_-30px_rgba(60,40,10,0.35)]">
        {/* Window bar */}
        <div className="flex items-center gap-3 border-b border-ink/[0.07] bg-[#f6f3ee] px-4 py-2.5">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          </span>
          <span className="mx-auto flex items-center gap-1.5 rounded-md bg-paper px-3 py-1 text-[11px] text-ink/50">
            <Lock size={10} /> business.zenerlink.ng
          </span>
        </div>
        <div className="flex text-left">
          {/* Sidebar */}
          <aside className="hidden w-44 shrink-0 border-r border-ink/[0.07] p-3 md:block">
            <p className="px-2 pb-4 pt-1 text-[11px] font-black tracking-[0.25em]">
              ZENERLINK <span className="font-mono text-[9px] tracking-[0.15em] text-zener-gold">BIZ</span>
            </p>
            {nav.map(([Icon, l, on]) => (
              <p key={l} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold ${on ? 'bg-[#fbf3e6] text-zener-gold' : 'text-ink/55'}`}>
                <Icon size={14} /> {l}
              </p>
            ))}
          </aside>
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-ink/45">Ada Ventures · Jahi, Abuja</p>
                <p className="text-[17px] font-bold">Good morning, Ada</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-zener-gold text-[11px] font-bold text-paper">AV</span>
            </div>
            {/* Stats */}
            <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-4">
              <div className="col-span-3 rounded-xl bg-ink p-4 text-paper lg:col-span-1">
                <p className="text-[10px] text-paper/55">Business wallet</p>
                <p className="mt-1 text-[18px] font-bold">₦84,500</p>
                <p className="mt-1 text-[10px] font-semibold text-zener-gold">+ Top up</p>
              </div>
              {[
                ['Sales today', '23'],
                ['Sold today', '₦142,000'],
                ['Customers', '318'],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0 rounded-xl border border-ink/[0.07] p-3 sm:p-4">
                  <p className="truncate text-[10px] text-ink/45">{k}</p>
                  <p className="mt-1 truncate text-[15px] font-bold sm:text-[18px]">{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.35fr]">
              {/* Sell */}
              <div className="rounded-xl border border-ink/[0.07] p-4">
                <p className="text-[13px] font-bold">Sell electricity</p>
                <div className="mt-3 space-y-2.5 text-[11px]">
                  <div className="rounded-lg border border-ink/[0.08] px-3 py-2">
                    <p className="text-ink/45">DisCo</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold">
                      <img src={discoLogo('AEDC')} alt="" className="h-4 w-4 rounded" /> Abuja (AEDC)
                    </p>
                  </div>
                  <div className="rounded-lg border border-ink/[0.08] px-3 py-2">
                    <p className="text-ink/45">Meter number or ZenTag</p>
                    <p className="mt-0.5 font-mono text-[12px] font-semibold">0213 2407 5400</p>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold text-[#15803d]">
                      <BadgeCheck size={11} /> CHUKWUEMEKA OBI
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-ink/[0.08] px-3 py-2">
                      <p className="text-ink/45">Amount</p>
                      <p className="mt-0.5 text-[12px] font-semibold">₦5,000</p>
                    </div>
                    <div className="rounded-lg border border-ink/[0.08] px-3 py-2">
                      <p className="text-ink/45">SMS token to</p>
                      <p className="mt-0.5 text-[12px] font-semibold">0806 555 0142</p>
                    </div>
                  </div>
                  <p className="flex h-9 items-center justify-center rounded-lg bg-zener-gold text-[12px] font-bold text-paper">Sell ₦5,000</p>
                </div>
              </div>
              {/* Recent sales */}
              <div className="rounded-xl border border-ink/[0.07] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-bold">Recent sales</p>
                  <p className="text-[10px] font-semibold text-zener-gold">View all</p>
                </div>
                <ul className="mt-2 divide-y divide-ink/[0.06]">
                  {sales.map(([d, m, n, a]) => (
                    <li key={m} className="flex items-center gap-3 py-2.5">
                      <img src={discoLogo(d)} alt="" className="h-7 w-7 shrink-0 rounded-md" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[11px] font-semibold">{n}</span>
                        <span className="block truncate font-mono text-[10px] text-ink/45">
                          {d} · {m}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[11px] font-semibold">{a}</span>
                        <span className="flex items-center justify-end gap-1 text-[10px] font-semibold text-[#15803d]">
                          <Check size={10} strokeWidth={3} /> SMS sent
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-4 text-center text-[12px] text-ink/40">The Zenerlink Business dashboard. Names and figures are an illustration.</p>
    </div>
  );
}

// The site menu in light colours, with the same Business dropdown.
function LightNav({ nav, signedIn }: { nav: Nav; signedIn: boolean }) {
  const [menu, setMenu] = useState(false);
  const [biz, setBiz] = useState(false);
  const go = (to: string) => (e: React.MouseEvent) => {
    setMenu(false);
    setBiz(false);
    if (to.startsWith('/#')) return;
    e.preventDefault();
    nav(to);
  };
  const links: [string, string][] = [
    ['/#buy', 'Buy electricity'],
    ['/#how', 'How it works'],
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto max-w-6xl rounded-xl border border-ink/[0.08] bg-paper/85 shadow-sm backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between gap-6 pl-5 pr-2 sm:h-16 sm:pl-6">
          <div className="flex items-center gap-9">
            <a href="/" onClick={go('/')} className="text-[16px] font-black tracking-[0.34em] text-ink">
              <Wordmark name="Zenerlink" />
            </a>
            <nav className="hidden items-center gap-0.5 lg:flex">
              {links.map(([to, label]) => (
                <a key={to} href={to} className="rounded-md px-3 py-2 text-[14px] font-medium text-ink/65 transition hover:text-ink">
                  {label}
                </a>
              ))}
              <div className="relative" onMouseLeave={() => setBiz(false)}>
                <button
                  type="button"
                  onClick={() => setBiz((o) => !o)}
                  onMouseEnter={() => setBiz(true)}
                  aria-expanded={biz}
                  className="flex items-center gap-1 rounded-md px-3 py-2 text-[14px] font-medium text-ink transition"
                >
                  Business <ChevronDown size={14} className={`transition ${biz ? 'rotate-180' : ''}`} />
                </button>
                {biz ? (
                  <div className="absolute left-0 top-full pt-2">
                    <div className="w-80 overflow-hidden rounded-xl border border-ink/[0.08] bg-paper p-1.5 shadow-xl">
                      {BUSINESS_MENU.map((m) => (
                        <a key={m.to} href={m.to} onClick={go(m.to)} className="block rounded-lg px-3.5 py-3 transition hover:bg-ink/[0.04]">
                          <span className="block text-[14px] font-semibold text-ink">{m.title}</span>
                          <span className="mt-0.5 block text-[13px] leading-5 text-ink/55">{m.body}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
              <a href="/#faq" className="rounded-md px-3 py-2 text-[14px] font-medium text-ink/65 transition hover:text-ink">
                Support
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={signedIn ? '/' : '/login'}
              onClick={go(signedIn ? '/' : '/login')}
              aria-label={signedIn ? 'Your account' : 'Sign in'}
              className="grid h-10 w-10 place-items-center rounded-full bg-ink/[0.06] text-ink/75 transition hover:bg-ink/[0.12] hover:text-ink"
            >
              <UserRound size={18} strokeWidth={1.6} />
            </a>
            <button
              type="button"
              onClick={() => setMenu((o) => !o)}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full bg-ink/[0.06] text-ink/75 lg:hidden"
            >
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {menu ? (
          <nav className="border-t border-ink/[0.08] px-5 pb-5 lg:hidden">
            {[...links, ['/#faq', 'Support'] as [string, string]].map(([to, label]) => (
              <a key={to} href={to} onClick={() => setMenu(false)} className="block border-b border-ink/[0.06] py-4 text-[16px] font-medium text-ink/80">
                {label}
              </a>
            ))}
            <p className="pb-1 pt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink/45">Business</p>
            {BUSINESS_MENU.map((m) => (
              <a key={m.to} href={m.to} onClick={go(m.to)} className="block border-b border-ink/[0.06] py-3.5">
                <span className="block text-[16px] font-medium text-ink/85">{m.title}</span>
                <span className="mt-0.5 block text-[13px] text-ink/55">{m.body}</span>
              </a>
            ))}
          </nav>
        ) : null}
      </div>
    </header>
  );
}

function LightFooter({ nav }: { nav: Nav }) {
  const link = (to: string, label: string) => (
    <a
      key={to}
      href={to}
      onClick={(e) => {
        if (to.startsWith('/#') || to.startsWith('http') || to.startsWith('mailto:')) return;
        e.preventDefault();
        nav(to);
      }}
      className="hover:text-ink"
    >
      {label}
    </a>
  );
  return (
    <footer className="border-t border-ink/[0.08] bg-[#faf7f2]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 text-[13px] text-ink/55 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[14px] font-black tracking-[0.34em] text-ink">
            <Wordmark name="Zenerlink" />
          </p>
          <p className="mt-2 text-[14px] font-semibold text-ink/75">{SLOGAN}</p>
          <p className="mt-3">&copy; Zenerlink. A product of Zieon Energies Ltd, RC 9519634.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {link('/#buy', 'Buy electricity')}
          {link('/business', 'Zenerlink Business')}
          {link('/guides', 'Guides')}
          {link('/terms', 'Terms')}
          {link('/privacy', 'Privacy')}
          {link('mailto:support@zenerlink.ng', 'support@zenerlink.ng')}
          <span className="flex items-center gap-1.5">
            <Lock size={12} /> Secured payments
          </span>
        </nav>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// business.zenerlink.ng: agents sign up (a Zenerlink account plus their
// business details) or sign in, then see where their application stands.
// ---------------------------------------------------------------------------

const input =
  'h-12 w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 text-[15px] text-white outline-none transition placeholder:text-white/30 focus:border-zener-gold/70 focus:ring-4 focus:ring-zener-gold/10';
const label = 'mb-1.5 block text-[13px] font-medium text-white/65';
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Network error. Check your connection and try again.');
const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function BusinessApp() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState<User | null>(null);
  const [app, setApp] = useState<BusinessApplication | null | undefined>(undefined); // undefined: loading
  const [checking, setChecking] = useState(true);

  const go = (p: string) => {
    window.history.pushState(null, '', p);
    setPath(p);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    document.title = 'Zenerlink Business';
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    api
      .resume()
      .then((r) => setUser(r?.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if (!user) return setApp(undefined);
    business
      .application()
      .then((r) => setApp(r.application))
      .catch(() => setApp(null));
  }, [user]);

  let body: React.ReactNode;
  if (checking || (user && app === undefined)) {
    body = <Loader2 className="mx-auto animate-spin text-zener-gold" />;
  } else if (!user) {
    body = path.startsWith('/signup') ? <SignUp onDone={(u, a) => (setUser(u), setApp(a))} go={go} /> : <SignIn onDone={setUser} go={go} />;
  } else if (!app || (app.status === 'rejected' && path.startsWith('/apply'))) {
    body = <ApplyForm user={user} prior={app ?? undefined} onDone={setApp} />;
  } else {
    body = <Status app={app} onReapply={() => go('/apply')} />;
  }

  return (
    <div className="theme-dark flex min-h-screen flex-col bg-black text-white">
      <header className="border-b border-white/[0.07]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <a href="https://www.zenerlink.ng/business" className="flex items-baseline gap-2.5">
            <span className="text-[14px] font-black tracking-[0.3em]">
              <Wordmark name="Zenerlink" />
            </span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zener-gold">Business</span>
          </a>
          {user ? (
            <button
              type="button"
              onClick={() => void api.logout().then(() => (setUser(null), go('/login')))}
              className="flex items-center gap-1.5 text-[13px] text-white/50 hover:text-white"
            >
              <LogOut size={14} /> Sign out
            </button>
          ) : (
            <a href="https://www.zenerlink.ng/business" className="text-[13px] text-white/50 hover:text-white">
              About Zenerlink Business
            </a>
          )}
        </div>
      </header>
      <main className="flex flex-1 items-start justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-[480px]">{body}</div>
      </main>
      <footer className="border-t border-white/[0.07] px-5 py-6 text-center text-[12px] text-white/35">
        Zenerlink Business · A product of Zieon Energies Ltd, RC 9519634 ·{' '}
        <a href="https://www.zenerlink.ng/help" className="hover:text-white">
          Help
        </a>
      </footer>
    </div>
  );
}

function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-[30px] font-bold leading-tight tracking-tight">{title}</h1>
      <p className="mt-2 text-[15px] text-white/55">{sub}</p>
    </div>
  );
}

function Password({ value, onChange, auto }: { value: string; onChange: (v: string) => void; auto: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={auto} className={`${input} pr-12`} />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
        {show ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  );
}

function Submit({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-zener-gold text-[15px] font-bold text-black transition hover:brightness-110 disabled:opacity-50">
      {busy ? <Loader2 size={17} className="animate-spin" /> : null} {children}
    </button>
  );
}

function SignIn({ onDone, go }: { onDone: (u: User) => void; go: (p: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        api
          .login(email.trim(), password)
          .then((s) => onDone(s.user))
          .catch((e) => setError(errText(e)))
          .finally(() => setBusy(false));
      }}
      className="space-y-5"
    >
      <Heading title="Agent sign in" sub="Sign in with your Zenerlink email and password." />
      <label className="block">
        <span className={label}>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={input} />
      </label>
      <label className="block">
        <span className={label}>Password</span>
        <Password value={password} onChange={setPassword} auto="current-password" />
      </label>
      {error ? <p className="text-[14px] text-zener-danger">{sentence(error)}</p> : null}
      <Submit busy={busy}>Sign in</Submit>
      <p className="text-center text-[14px] text-white/50">
        New to Zenerlink Business?{' '}
        <a href="/signup" onClick={(e) => (e.preventDefault(), go('/signup'))} className="font-semibold text-zener-gold">
          Become an agent
        </a>
      </p>
      <p className="text-center text-[13px] text-white/35">
        Forgot your password?{' '}
        <a href="https://www.zenerlink.ng/login" className="underline hover:text-white">
          Reset it on zenerlink.ng
        </a>
      </p>
    </form>
  );
}

type BizFields = { business_name: string; business_type: string; phone: string; state: string; area: string; daily_sales: string };
const emptyBiz: BizFields = { business_name: '', business_type: '', phone: '', state: '', area: '', daily_sales: '' };

function BusinessFields({ f, set }: { f: BizFields; set: (k: keyof BizFields, v: string) => void }) {
  return (
    <>
      <label className="block">
        <span className={label}>Business name</span>
        <input value={f.business_name} onChange={(e) => set('business_name', e.target.value)} placeholder="e.g. Ada Ventures" required className={input} />
      </label>
      <label className="block">
        <span className={label}>What kind of business?</span>
        <select value={f.business_type} onChange={(e) => set('business_type', e.target.value)} required className={input}>
          <option value="">Choose one</option>
          {BUSINESS_TYPES.map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={label}>Business phone number</span>
        <input type="tel" value={f.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0803 123 4567" autoComplete="tel" required className={input} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>State</span>
          <select value={f.state} onChange={(e) => set('state', e.target.value)} required className={input}>
            <option value="">Choose</option>
            {NIGERIAN_STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>Area or address</span>
          <input value={f.area} onChange={(e) => set('area', e.target.value)} placeholder="e.g. Jahi market" className={input} />
        </label>
      </div>
      <label className="block">
        <span className={label}>
          About how many electricity sales a day? <span className="text-white/35">(optional)</span>
        </span>
        <input value={f.daily_sales} onChange={(e) => set('daily_sales', e.target.value)} placeholder="e.g. 10 to 20" className={input} />
      </label>
    </>
  );
}

function SignUp({ onDone, go }: { onDone: (u: User, a: BusinessApplication | null) => void; go: (p: string) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [f, setF] = useState<BizFields>(emptyBiz);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [exists, setExists] = useState(false);
  const set = (k: keyof BizFields, v: string) => setF((x) => ({ ...x, [k]: v }));

  const submit = async () => {
    setBusy(true);
    setError('');
    setExists(false);
    try {
      const s = await api.register(email.trim(), f.phone, name.trim(), password);
      try {
        const r = await business.apply(f);
        onDone(s.user, r.application);
      } catch (e) {
        // The account exists now: they finish the business details signed in.
        setError(errText(e));
        onDone(s.user, null);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setExists(true);
      else setError(errText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-5"
    >
      <Heading title="Become a Zenerlink agent" sub="Sell electricity for every DisCo and earn on every sale. It’s free to join." />
      <label className="block">
        <span className={label}>Your full name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required className={input} />
      </label>
      <label className="block">
        <span className={label}>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required className={input} />
      </label>
      <label className="block">
        <span className={label}>Create a password</span>
        <Password value={password} onChange={setPassword} auto="new-password" />
        <span className="mt-1.5 block text-[12px] text-white/35">At least 8 characters.</span>
      </label>
      <div className="border-t border-white/[0.08] pt-5" />
      <BusinessFields f={f} set={set} />
      {exists ? (
        <p className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-4 py-3 text-[14px] text-white/70">
          You already have a Zenerlink account with this email.{' '}
          <a href="/login" onClick={(e) => (e.preventDefault(), go('/login'))} className="font-semibold text-zener-gold">
            Sign in
          </a>{' '}
          to apply with it.
        </p>
      ) : null}
      {error ? <p className="text-[14px] text-zener-danger">{sentence(error)}</p> : null}
      <Submit busy={busy}>Apply to become an agent</Submit>
      <p className="text-center text-[14px] text-white/50">
        Already an agent or have a Zenerlink account?{' '}
        <a href="/login" onClick={(e) => (e.preventDefault(), go('/login'))} className="font-semibold text-zener-gold">
          Sign in
        </a>
      </p>
      <p className="text-center text-[12px] leading-5 text-white/35">
        By applying you agree to our{' '}
        <a href="https://www.zenerlink.ng/terms" className="underline hover:text-white">
          Terms
        </a>{' '}
        and{' '}
        <a href="https://www.zenerlink.ng/privacy" className="underline hover:text-white">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}

function ApplyForm({ user, prior, onDone }: { user: User; prior?: BusinessApplication; onDone: (a: BusinessApplication) => void }) {
  const [f, setF] = useState<BizFields>(
    prior
      ? { business_name: prior.business_name, business_type: prior.business_type, phone: prior.phone, state: prior.state, area: prior.area, daily_sales: prior.daily_sales }
      : { ...emptyBiz, phone: user.phone ?? '' },
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof BizFields, v: string) => setF((x) => ({ ...x, [k]: v }));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        business
          .apply(f)
          .then((r) => onDone(r.application))
          .catch((e) => setError(errText(e)))
          .finally(() => setBusy(false));
      }}
      className="space-y-5"
    >
      <Heading
        title={prior ? 'Update your application' : 'Tell us about your business'}
        sub={`Signed in as ${user.email || user.name}. A few details and we’ll review your application.`}
      />
      {prior?.review_note ? <p className="rounded-lg border border-zener-warn/30 bg-zener-warn/[0.06] px-4 py-3 text-[14px] text-zener-warn">Our team said: {prior.review_note}</p> : null}
      <BusinessFields f={f} set={set} />
      {error ? <p className="text-[14px] text-zener-danger">{sentence(error)}</p> : null}
      <Submit busy={busy}>{prior ? 'Send again' : 'Apply to become an agent'}</Submit>
    </form>
  );
}

function Status({ app, onReapply }: { app: BusinessApplication; onReapply: () => void }) {
  const rows: [string, string][] = [
    ['Business', app.business_name],
    ['Type', app.business_type_label],
    ['Phone', app.phone],
    ['Location', [app.area, app.state].filter(Boolean).join(', ')],
    ['Applied', new Date(app.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })],
  ];
  const head =
    app.status === 'approved'
      ? { icon: <Check size={22} />, tone: 'text-zener-success', title: 'You’re approved', sub: 'Welcome to Zenerlink Business. We’re setting up your agent account and will email you when you can start selling.' }
      : app.status === 'rejected'
        ? { icon: <XCircle size={22} />, tone: 'text-zener-danger', title: 'We couldn’t approve this yet', sub: app.review_note || 'Please check your details and send your application again.' }
        : { icon: <Clock size={22} />, tone: 'text-zener-gold', title: 'Application received', sub: 'We’re reviewing your details, usually within a day or two. We’ll email you as soon as you’re approved.' };
  return (
    <div>
      <span className={`grid h-11 w-11 place-items-center rounded-full border border-white/[0.12] ${head.tone}`}>{head.icon}</span>
      <h1 className="mt-5 text-[30px] font-bold leading-tight tracking-tight">{head.title}</h1>
      <p className="mt-2 text-[15px] leading-7 text-white/60">{head.sub}</p>
      <dl className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08] text-[14px]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-3">
            <dt className="text-white/45">{k}</dt>
            <dd className="text-right font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      {app.status === 'rejected' ? (
        <button type="button" onClick={onReapply} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-zener-gold text-[15px] font-bold text-black hover:brightness-110">
          Update and send again <ArrowRight size={16} />
        </button>
      ) : null}
      <a href="https://www.zenerlink.ng" className="mt-6 block text-center text-[14px] text-white/50 hover:text-white">
        Buy electricity for yourself on zenerlink.ng
      </a>
    </div>
  );
}
