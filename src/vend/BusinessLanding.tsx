import { useEffect, useRef } from 'react';
import { ChevronDown, CircleHelp, ListChecks, Lock, MoreVertical, Receipt, Sparkles, Users, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SLOGAN, applyPageSeo } from '../seo/site';
import { BUSINESS, BUSINESS_FAQS, BUSINESS_HERO, BUSINESS_STEPS, BUSINESS_URL } from '../seo/business';
import { Wordmark } from './kit';
import type { Nav } from './links';
import overviewShot from '../assets/business/overview.webp';
import sellShot from '../assets/business/sell.webp';
import customersShot from '../assets/business/customers.webp';
import walletShot from '../assets/business/wallet.webp';
import salesShot from '../assets/business/sales.webp';
import heroPhoto from '../assets/business/hero-pos.webp';

// ---------------------------------------------------------------------------
// zenerlink.ng/business: what Zenerlink Business is, in the same look as the
// agent dashboard itself (grey canvas, white cards, mono figures, panels with
// mono caps headers, black buttons, one blue accent), with screenshots of the
// dashboard (its demo agent). Fixed colours: light whatever the device theme.
// ---------------------------------------------------------------------------

const CANVAS = 'bg-[#EDEDED]';
const ACCENT = '#7091C2';
const sans = { fontFamily: "'Geist', ui-sans-serif, system-ui, sans-serif" };
const mono = "font-['Geist_Mono',ui-monospace,monospace]";
const btnDark = 'inline-flex h-11 items-center gap-2 rounded-lg bg-ink px-5 text-[15px] font-medium text-paper transition hover:bg-ink/85';
const btnLight = 'inline-flex h-11 items-center gap-2 rounded-lg border border-ink/[0.12] bg-paper px-5 text-[15px] font-medium text-ink transition hover:border-ink/30';

// Geist and Geist Mono, loaded only on this page.
function useFonts() {
  useEffect(() => {
    const id = 'zl-geist';
    if (document.getElementById(id)) return;
    const l = document.createElement('link');
    l.id = id;
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap';
    document.head.appendChild(l);
  }, []);
}

const FEATURES: { icon: LucideIcon; tag: string; title: string; body: string; points: string[]; shot: string; alt: string }[] = [
  {
    icon: Receipt,
    tag: 'Sell electricity',
    title: 'Sell in seconds, to the right meter.',
    body: 'Pick the DisCo, type the meter number and check it: the name on the meter comes back from the DisCo before you take the money. The token shows on screen and goes to your customer by SMS.',
    points: ['Every DisCo, prepaid and postpaid', 'Name check before you sell', 'Receipt with your business name, to print or share'],
    shot: sellShot,
    alt: 'Selling electricity in the Zenerlink Business dashboard: the DisCo, the meter checked with the customer’s name, the amount and the customer’s phone.',
  },
  {
    icon: Users,
    tag: 'Customers',
    title: 'Know your regulars, and who’s gone quiet.',
    body: 'Everyone you sell to is kept by meter: how often they buy and how much. Regulars who haven’t been back in 10 days stand out, so a quick call brings them back before they buy elsewhere.',
    points: ['Regulars, new customers and who’s due to buy again', 'One tap to sell to a customer again', 'Your biggest customers at a glance'],
    shot: customersShot,
    alt: 'The customers page: regulars, customers due to buy again, and a list with a Sell button on each.',
  },
  {
    icon: Wallet,
    tag: 'Wallet',
    title: 'One wallet, and you know when to top up.',
    body: 'Top up by bank transfer from any bank app; it lands within a minute. The dashboard works out how many days your balance lasts at your usual pace, and every top-up and sale is on record.',
    points: ['Your own account number for top-ups', 'Days left at your usual pace', 'Every movement, with the balance after it'],
    shot: walletShot,
    alt: 'The wallet page: balance, days left, the account to top up by bank transfer, and activity.',
  },
];

const NEEDS: [string, string][] = [
  ['A phone or laptop', 'Sell from the browser. No POS machine needed.'],
  ['Your business name and location', 'So customers and our team know where you sell.'],
  ['A Nigerian phone number', 'For your account and to reach you about sales.'],
  ['Your BVN or a valid ID', 'We may ask for it before you start selling, to keep everyone safe.'],
];

export function BusinessLanding({ nav, signedIn }: { nav: Nav; signedIn: boolean }) {
  useEffect(() => applyPageSeo(BUSINESS), []);
  useFonts();
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);
  return (
    <div ref={root} className={`min-h-screen ${CANVAS} text-ink [color-scheme:light]`} style={sans}>
      <style>{MOTION}</style>
      <Header nav={nav} signedIn={signedIn} />

      {/* Hero: a POS hand-off photo. The hands sit in the left third on a
          plain grey wall, so the words go on the empty right half. */}
      <section className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-10">
        <p className="flex items-center gap-2 text-[15px] text-ink/50">
          <a href="/" onClick={(e) => (e.preventDefault(), nav('/'))} className="hover:text-ink">
            Zenerlink
          </a>
          <span>/</span>
          <span className="text-ink">Business</span>
        </p>
        <div className="relative mt-6 overflow-hidden rounded-3xl bg-[#C8CBD0]">
          <img
            src={heroPhoto}
            alt="A shop agent holds out a POS terminal while a customer hands over a card."
            width={2200}
            height={1467}
            fetchPriority="high"
            data-hero-photo
            style={{ maskImage: 'linear-gradient(to right, #000 70%, transparent)', WebkitMaskImage: 'linear-gradient(to right, #000 70%, transparent)' }}
            className="h-[300px] w-full object-cover object-[30%_45%] sm:h-[380px] lg:absolute lg:inset-y-0 lg:left-0 lg:h-full lg:w-[62%] lg:object-[40%_50%]"
          />
          <div className="relative px-6 pb-8 pt-6 sm:px-10 sm:pb-10 lg:ml-auto lg:w-[56%] lg:py-24 lg:pl-0 lg:pr-14">
            <h1 data-hero="1" className="text-[38px] font-semibold leading-[1.04] tracking-tight sm:text-[52px]">{BUSINESS_HERO.heading}</h1>
            <p data-hero="2" className="mt-5 max-w-xl text-[17px] leading-7 text-ink/70">{BUSINESS_HERO.body}</p>
            <div data-hero="3" className="mt-8 flex flex-wrap gap-2">
              <a href={`${BUSINESS_URL}/signup`} className={btnDark}>
                Become an agent
              </a>
              <a href={`${BUSINESS_URL}/login`} className={btnLight}>
                Agent sign in
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The dashboard */}
      <section data-reveal className="mx-auto max-w-6xl px-5 pb-6 pt-14 sm:px-8">
        <p className={`${mono} text-[12px] uppercase tracking-[0.2em] text-ink/45`}>The dashboard</p>
        <h2 className="mt-3 max-w-2xl text-[30px] font-semibold leading-tight tracking-tight sm:text-[38px]">Your whole business on one screen.</h2>
        <p className="mt-3 max-w-2xl text-[16px] leading-7 text-ink/60">Today’s sales, your wallet and how long it lasts, what needs your attention, and every sale as it happens. On your phone or laptop.</p>
        <Shot src={overviewShot} w={2000} h={1250} alt="The Zenerlink Business dashboard overview: sales this month, the business wallet, sales by day, what needs attention, live sales and sales by DisCo." className="mt-8" />
        <p className="mt-3 text-center text-[12.5px] text-ink/45">Names and figures are an illustration.</p>
      </section>

      {/* How it works */}
      <section data-reveal className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <Panel icon={ListChecks} title="How it works">
          <div className="grid gap-px overflow-hidden rounded-xl bg-ink/[0.07] md:grid-cols-3">
            {BUSINESS_STEPS.map(([t, d], i) => (
              <div key={t} className="bg-paper p-6">
                <p className={`${mono} text-[13px]`} style={{ color: ACCENT }}>
                  0{i + 1}
                </p>
                <p className="mt-3 text-[19px] font-semibold">{t}</p>
                <p className="mt-2 text-[15px] leading-7 text-ink/60">{d}</p>
              </div>
            ))}
          </div>
        </Panel>
      </section>

      {/* Features with screenshots */}
      {FEATURES.map((f, i) => (
        <section data-reveal key={f.tag} className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
          <div className={`grid items-center gap-8 lg:gap-12 ${i % 2 ? 'lg:grid-cols-[1.45fr_1fr] lg:[&>*:first-child]:order-2' : 'lg:grid-cols-[1fr_1.45fr]'}`}>
            <div>
              <p className={`${mono} flex items-center gap-2 text-[12px] uppercase tracking-[0.12em] text-ink/60`}>
                <f.icon size={15} /> {f.tag}
              </p>
              <h2 className="mt-4 text-[30px] font-semibold leading-[1.1] tracking-tight sm:text-[36px]">{f.title}</h2>
              <p className="mt-4 text-[16px] leading-7 text-ink/60">{f.body}</p>
              <ul className="mt-6 divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
                {f.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 py-3 text-[15px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT }} /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <Shot src={f.shot} w={1600} h={f.shot === walletShot ? 932 : 795} alt={f.alt} />
          </div>
        </section>
      ))}

      {/* Sales + insight */}
      <section data-reveal className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <Panel icon={Receipt} title="Every sale, on record">
          <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-center">
            <Shot src={salesShot} w={1600} h={932} alt="The sales page: every sale with its status, amount, units and an Open button for the receipt." bare />
            <div className="space-y-4">
              <p className="text-[16px] leading-7 text-ink/65">
                Every sale with its token, receipt and status. If a DisCo is slow, the sale waits in “Delayed” while our team follows up, and your customer gets the SMS the moment the token arrives. If it fails, the money goes straight back to your wallet.
              </p>
              <div className="rounded-xl border px-4 py-3" style={{ borderColor: `${ACCENT}40`, background: `${ACCENT}12` }}>
                <p className="flex items-center gap-1.5 text-[13px] font-medium" style={{ color: ACCENT }}>
                  <Sparkles size={14} /> Insight
                </p>
                <p className="mt-1 text-[13px] leading-5 text-ink/70">
                  The dashboard tells you what needs your attention each day: sales waiting on a DisCo, refunds, a wallet running low, and regulars due to buy again.
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </section>

      {/* What you need + questions */}
      <section data-reveal className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 lg:grid-cols-2">
        <Panel icon={ListChecks} title="What you need to start">
          <ul className="divide-y divide-ink/[0.07]">
            {NEEDS.map(([t, d]) => (
              <li key={t} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-[15.5px] font-medium">{t}</p>
                <p className="mt-0.5 text-[14px] text-ink/55">{d}</p>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel icon={CircleHelp} title="Questions agents ask">
          <div className="divide-y divide-ink/[0.07]">
            {BUSINESS_FAQS.map(([q, a]) => (
              <details key={q} className="group py-3.5 first:pt-0 last:pb-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-medium">
                  {q}
                  <ChevronDown size={16} className="shrink-0 text-ink/40 transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-[14.5px] leading-6 text-ink/60">{a}</p>
              </details>
            ))}
          </div>
        </Panel>
      </section>

      {/* Closing */}
      <section data-reveal className="px-5 pb-16 pt-6 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-2xl bg-ink px-8 py-12 text-paper sm:px-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">Start selling electricity.</h2>
            <p className="mt-2 text-[15px] text-paper/60">Free to join. We’re onboarding our first agents now.</p>
          </div>
          <a href={`${BUSINESS_URL}/signup`} className="inline-flex h-11 items-center rounded-lg bg-paper px-5 text-[15px] font-medium text-ink hover:bg-paper/90">
            Become an agent
          </a>
        </div>
      </section>

      <Footer nav={nav} />
    </div>
  );
}

// A panel like the dashboard's: mono caps header over a white card.
function Panel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink/[0.06] bg-[#F5F5F5] p-1.5">
      <div className="flex items-center justify-between px-3.5 py-2.5">
        <p className={`${mono} flex items-center gap-2.5 text-[12px] uppercase tracking-[0.12em] text-ink/70`}>
          <Icon size={15} className="text-ink/55" /> {title}
        </p>
        <MoreVertical size={15} className="text-ink/30" />
      </div>
      <div className="rounded-xl border border-ink/[0.06] bg-paper p-5 sm:p-6">{children}</div>
    </div>
  );
}

// A dashboard screenshot in a browser frame.
function Shot({ src, w, h, alt, className = '', eager, bare }: { src: string; w: number; h: number; alt: string; className?: string; eager?: boolean; bare?: boolean }) {
  const img = <img src={src} width={w} height={h} alt={alt} className="block h-auto w-full" loading={eager ? 'eager' : 'lazy'} decoding="async" />;
  if (bare) return <div className="overflow-hidden rounded-xl border border-ink/[0.08]">{img}</div>;
  return (
    <figure data-shot className={`overflow-hidden rounded-2xl border border-ink/[0.08] bg-paper shadow-[0_24px_60px_-30px_rgba(0,0,0,0.3)] ${className}`}>
      <div className="flex items-center gap-3 border-b border-ink/[0.07] bg-[#F5F5F5] px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        </span>
        <span className="mx-auto flex items-center gap-1.5 rounded-md border border-ink/[0.07] bg-paper px-3 py-1 text-[11px] text-ink/50">
          <Lock size={10} /> business.zenerlink.ng
        </span>
      </div>
      {img}
    </figure>
  );
}

function Header({ nav, signedIn }: { nav: Nav; signedIn: boolean }) {
  const go = (to: string) => (e: React.MouseEvent) => (e.preventDefault(), nav(to));
  return (
    <header className="sticky top-0 z-40 border-b border-ink/[0.07] bg-[#EDEDED]/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="/" onClick={go('/')} className="shrink-0 text-[13px] font-black tracking-[0.24em] text-ink sm:text-[15px] sm:tracking-[0.3em]">
          <Wordmark name="Zenerlink" />
        </a>
        <nav className="flex items-center gap-1 sm:gap-2">
          <a href="/" onClick={go('/')} className="hidden rounded-lg px-3 py-2 text-[15px] text-ink/65 hover:text-ink sm:inline">
            {signedIn ? 'My account' : 'Buy electricity'}
          </a>
          <a href={`${BUSINESS_URL}/login`} className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[14px] text-ink/65 hover:text-ink sm:px-3 sm:text-[15px]">
            Sign in
          </a>
          <a href={`${BUSINESS_URL}/signup`} className="whitespace-nowrap rounded-lg bg-ink px-3.5 py-2.5 text-[13px] font-medium text-paper hover:bg-ink/85 sm:px-4 sm:text-[14.5px]">
            Become an agent
          </a>
        </nav>
      </div>
    </header>
  );
}

function Footer({ nav }: { nav: Nav }) {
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
    <footer className="border-t border-ink/[0.08]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-[13px] text-ink/55 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[14px] font-black tracking-[0.34em] text-ink">
            <Wordmark name="Zenerlink" />
          </p>
          <p className="mt-2 text-[14px] font-medium text-ink/70">{SLOGAN}</p>
          <p className="mt-2">&copy; Zenerlink. A product of Zieon Energies Ltd, RC 9519634.</p>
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

// Minimal motion: the hero fades up on load; sections and screenshots fade in
// once as they scroll into view. Off for people who ask for reduced motion,
// and nothing is hidden until the script runs.
const MOTION = `
@keyframes zb-up { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes zb-photo { from { opacity: 0; transform: scale(1.04) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: no-preference) {
  [data-hero] { animation: zb-up .7s cubic-bezier(.2,.7,.2,1) both }
  [data-hero="2"] { animation-delay: .1s }
  [data-hero="3"] { animation-delay: .2s }
  [data-hero-photo] { animation: zb-photo 1.1s cubic-bezier(.2,.7,.2,1) both }
  .zb-motion [data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity .7s ease, transform .7s cubic-bezier(.2,.7,.2,1) }
  .zb-motion [data-reveal] [data-shot] { transform: scale(.97); transition: transform .9s cubic-bezier(.2,.7,.2,1) .1s }
  .zb-motion [data-reveal].is-in { opacity: 1; transform: none }
  .zb-motion [data-reveal].is-in [data-shot] { transform: none }
}`;

function useReveal(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.08 },
    );
    // Whatever is already on screen stays put; only what's below animates.
    el.querySelectorAll('[data-reveal]').forEach((n) => (n.getBoundingClientRect().top < window.innerHeight ? n.classList.add('is-in') : io.observe(n)));
    el.classList.add('zb-motion');
    return () => io.disconnect();
  }, [root]);
}
