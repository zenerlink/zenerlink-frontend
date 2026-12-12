import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { whatsNew, type ProductUpdate, type UpdatesFeed } from '../lib/api';
import { card, message } from './kit';
import boltMark from '../assets/logo-icon-white.svg';

// ---------------------------------------------------------------------------
// The welcome tour, What's new, and the spotlight that walks through the
// page. Spots are marked in the page with data-tour="…"; updates written on
// the ops site name the spot each item is about (its target), so "Take the
// tour" shows exactly what changed. Steps whose spot isn't on screen (the
// desktop sidebar on a phone, saved meters before the first purchase) are
// skipped.
// ---------------------------------------------------------------------------

export type TourStep = { target: string; title: string; body: string };

export const WELCOME_TOUR: TourStep[] = [
  { target: 'saved-meters', title: 'Your saved meters', body: 'Every meter you buy for is saved here. Tap one to buy for it again.' },
  {
    target: 'meter-number',
    title: 'Meter number or ZenTag',
    body: 'Type the meter number, scan it with your camera, or send someone’s ZenTag like @amaka. We show the name on the meter before you pay.',
  },
  { target: 'amount', title: 'How much', body: 'Pick an amount or type your own. You’ll see about how many units you’ll get.' },
  { target: 'when', title: 'Now or later', body: 'Buy now, or set auto-buy so your light never runs out.' },
  { target: 'pay-with', title: 'Pay your way', body: 'Pay by bank transfer from any bank app, or from your Zenerlink wallet for an instant token.' },
  { target: 'order-summary', title: 'Check before you pay', body: 'Your meter, the name on it, the amount and the fee, all in one place.' },
  { target: 'wallet', title: 'Your wallet', body: 'Add money once, then buy in one tap. Tap + to top up.' },
  { target: 'notifications', title: 'Notifications', body: 'Tokens, payments and replies from our team show up here.' },
  { target: 'menu', title: 'Everything else', body: 'Your history, meters, wallet and settings. Tap your name at the top for airtime, TV and What’s new.' },
  { target: 'chat', title: 'We’re here', body: 'Stuck? Chat with us any time, right from this button.' },
];

// The spots an update can point at, for the ops site's picker (keep in step
// with the data-tour attributes in the pages).
export const TOUR_SPOTS = WELCOME_TOUR.map((s) => s.target);

const startEvent = 'zl:tour';

// startTour runs a tour from anywhere (the What's new page, a button).
export const startTour = (steps: TourStep[]) => window.dispatchEvent(new CustomEvent<TourStep[]>(startEvent, { detail: steps }));

// The unseen count, for the dot on the What's new menu item.
let unseen = 0;
const listeners = new Set<() => void>();
const setUnseen = (n: number) => {
  unseen = n;
  listeners.forEach((l) => l());
};
export const useUnseenUpdates = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => unseen,
  );

export const updateDate = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' });

export const updateSteps = (u: ProductUpdate): TourStep[] =>
  u.items.filter((i) => i.target).map((i) => ({ target: i.target, title: i.title, body: i.body }));

// TourHost decides what to show once per visit: the welcome (new accounts,
// on the buy page), else the newest update they haven't seen. It also runs
// any tour started with startTour.
export function TourHost({ path, nav }: { path: string; nav: (to: string) => void }) {
  const [feed, setFeed] = useState<UpdatesFeed | null>(null);
  const [welcome, setWelcome] = useState(false);
  const [news, setNews] = useState<ProductUpdate | null>(null);
  const [steps, setSteps] = useState<TourStep[] | null>(null);
  const decided = useRef(false);

  useEffect(() => {
    whatsNew
      .feed()
      .then((f) => {
        setFeed(f);
        setUnseen(f.unseen.length);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!feed || decided.current) return;
    if (!feed.tour_done) {
      // The tour is about the buy page: wait until they're on it.
      if (path !== '/') return;
      decided.current = true;
      setWelcome(true);
    } else if (feed.unseen.length) {
      decided.current = true;
      setNews(feed.unseen[0]);
    }
  }, [feed, path]);

  useEffect(() => {
    const on = (e: Event) => setSteps((e as CustomEvent<TourStep[]>).detail);
    window.addEventListener(startEvent, on);
    return () => window.removeEventListener(startEvent, on);
  }, []);

  const finishWelcome = () => {
    whatsNew.tour(true).catch(() => undefined);
    // A new account has nothing to catch up on.
    if (feed?.unseen.length) whatsNew.seen().then(() => setUnseen(0), () => undefined);
  };
  const seeNews = () => {
    setNews(null);
    whatsNew.seen().then(() => setUnseen(0), () => undefined);
  };
  const run = (s: TourStep[]) => {
    if (path !== '/') nav('/');
    // Let the buy page render before looking for its spots.
    window.setTimeout(() => setSteps(s), path === '/' ? 0 : 400);
  };

  return (
    <>
      {welcome ? (
        <Welcome
          onTour={() => {
            setWelcome(false);
            run(WELCOME_TOUR);
          }}
          onSkip={() => {
            setWelcome(false);
            finishWelcome();
          }}
        />
      ) : null}
      {news ? (
        <NewsModal
          update={news}
          more={(feed?.unseen.length ?? 1) - 1}
          onClose={seeNews}
          onTour={() => {
            const s = updateSteps(news);
            seeNews();
            run(s);
          }}
          onMore={() => {
            seeNews();
            nav('/whats-new');
          }}
        />
      ) : null}
      {steps ? (
        <Spotlight
          steps={steps}
          onEnd={() => {
            if (steps === WELCOME_TOUR) finishWelcome();
            setSteps(null);
          }}
        />
      ) : null}
    </>
  );
}

// --- the dialogs ---

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  useEffect(() => {
    if (!onClose) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true">
      {children}
    </div>
  );
}

const sheet = 'w-full border border-white/[0.1] bg-[rgb(var(--zener-surface))] shadow-2xl rounded-t-3xl sm:rounded-3xl';

function Welcome({ onTour, onSkip }: { onTour: () => void; onSkip: () => void }) {
  return (
    <Backdrop onClose={onSkip}>
      <div className={`${sheet} max-w-sm px-7 pb-[calc(1.75rem+env(safe-area-inset-bottom))] pt-8 text-center sm:pb-7`}>
        {/* The bolt alone, in the brand gold (a mask, so it follows the theme). */}
        <span
          aria-hidden="true"
          className="mx-auto block h-12 w-9 bg-zener-gold"
          style={{ WebkitMaskImage: `url("${boltMark}")`, maskImage: `url("${boltMark}")`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center' }}
        />
        <h2 className="mt-4 text-xl font-bold">Let’s take a quick tour</h2>
        <p className="mt-2 text-sm text-white/55">It takes less than a minute, and you can skip any time.</p>
        <button type="button" onClick={onTour} className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zener-gold text-sm font-bold text-black hover:brightness-110">
          Take the tour <ArrowRight size={16} />
        </button>
        <button type="button" onClick={onSkip} className="mt-3 h-10 w-full text-sm font-semibold text-white/45 hover:text-white">
          Skip the tour
        </button>
      </div>
    </Backdrop>
  );
}

function NewsModal({ update, more, onClose, onTour, onMore }: { update: ProductUpdate; more: number; onClose: () => void; onTour: () => void; onMore: () => void }) {
  const tour = updateSteps(update).length > 0;
  return (
    <Backdrop onClose={onClose}>
      <div className={`${sheet} flex max-h-[88vh] max-w-xl flex-col overflow-hidden`}>
        <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-7">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
            <Sparkles size={18} className="text-zener-gold" />
            What’s new · {updateDate(update.published_at)}
          </p>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full text-white/50 hover:bg-white/[0.06] hover:text-white">
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-5 sm:px-7">
          <h2 className="mt-4 text-xl font-bold">{update.title}</h2>
          {update.summary ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/60">{update.summary}</p> : null}
          {update.items.length ? (
            <div className="mt-5 space-y-2.5 border-t border-white/[0.07] pt-5">
              {update.items.map((it, i) => (
                <UpdateItemCard key={i} tag={it.tag} title={it.title} body={it.body} clamp />
              ))}
            </div>
          ) : null}
          {more > 0 ? (
            <button type="button" onClick={onMore} className="mt-4 text-sm font-semibold text-zener-gold hover:brightness-110">
              See {more} more {more === 1 ? 'update' : 'updates'}
            </button>
          ) : null}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-6 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-4">
          <button type="button" onClick={onClose} className="h-11 rounded-xl px-3 text-sm font-semibold text-white/70 hover:text-white">
            Got it
          </button>
          {tour ? (
            <button type="button" onClick={onTour} className="flex h-11 items-center gap-2 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black hover:brightness-110">
              Take the tour <ArrowRight size={16} />
            </button>
          ) : null}
        </div>
      </div>
    </Backdrop>
  );
}

export function UpdateItemCard({ tag, title, body, clamp }: { tag: string; title: string; body: string; clamp?: boolean }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 sm:flex-row sm:gap-4">
      {tag ? (
        <span className="h-fit w-fit shrink-0 rounded-md bg-white/[0.06] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">{tag}</span>
      ) : null}
      <div className="min-w-0">
        <p className="text-sm font-bold">{title}</p>
        {body ? <p className={`mt-1 whitespace-pre-line text-sm leading-relaxed text-white/55 ${clamp ? 'line-clamp-3' : ''}`}>{body}</p> : null}
      </div>
    </div>
  );
}

// --- the spotlight ---

const visible = (el: Element | null): el is HTMLElement => {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};
const spot = (target: string) => [...document.querySelectorAll(`[data-tour="${CSS.escape(target)}"]`)].find(visible) ?? null;

function Spotlight({ steps, onEnd }: { steps: TourStep[]; onEnd: () => void }) {
  // Only the steps whose spot is on screen, worked out when the tour starts.
  const [list] = useState(() => steps.filter((s) => spot(s.target)));
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const tip = useRef<HTMLDivElement>(null);
  const [tipH, setTipH] = useState(180);

  useEffect(() => {
    if (!list.length) onEnd();
  }, [list, onEnd]);

  const step = list[i];
  useEffect(() => {
    if (!step) return;
    const el = spot(step.target);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const measure = () => setRect(spot(step.target)?.getBoundingClientRect() ?? null);
    measure();
    const t = window.setTimeout(measure, 350);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [step]);

  useLayoutEffect(() => {
    if (tip.current) setTipH(tip.current.offsetHeight);
  }, [i, rect]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEnd();
      if (e.key === 'ArrowRight') setI((n) => (n + 1 < list.length ? n + 1 : n));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [list.length, onEnd]);

  if (!step || !rect) return null;
  const pad = 8;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = Math.min(340, vw - 32);
  const below = rect.bottom + pad + 14 + tipH < vh || rect.top < tipH + 40;
  const top = below ? Math.min(rect.bottom + pad + 14, vh - tipH - 16) : Math.max(16, rect.top - pad - 14 - tipH);
  const left = Math.min(Math.max(16, rect.left + rect.width / 2 - width / 2), vw - width - 16);
  const last = i === list.length - 1;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={step.title}>
      {/* Click outside the spot does nothing: the buttons drive the tour. */}
      <div className="absolute inset-0" />
      <div
        className="pointer-events-none absolute rounded-2xl ring-2 ring-zener-gold transition-all duration-300"
        style={{
          top: rect.top - pad,
          left: rect.left - pad,
          width: rect.width + pad * 2,
          height: rect.height + pad * 2,
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.72)',
        }}
      />
      <div ref={tip} className="absolute rounded-2xl border border-white/[0.1] bg-[rgb(var(--zener-surface))] p-5 shadow-2xl transition-[top,left] duration-300" style={{ top, left, width }}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-zener-gold">
            {i + 1} of {list.length}
          </p>
          <button type="button" onClick={onEnd} aria-label="End the tour" className="-mr-2 -mt-2 grid h-8 w-8 place-items-center rounded-full text-white/45 hover:bg-white/[0.06] hover:text-white">
            <X size={16} />
          </button>
        </div>
        <p className="mt-1 text-base font-bold">{step.title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-white/60">{step.body}</p>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full rounded-full bg-zener-gold transition-all duration-300" style={{ width: `${((i + 1) / list.length) * 100}%` }} />
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          {i > 0 ? (
            <button type="button" onClick={() => setI(i - 1)} className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white/65 hover:text-white">
              <ArrowLeft size={15} /> Back
            </button>
          ) : (
            <button type="button" onClick={onEnd} className="h-10 rounded-xl px-3 text-sm font-semibold text-white/45 hover:text-white">
              Skip
            </button>
          )}
          <button
            type="button"
            onClick={() => (last ? onEnd() : setI(i + 1))}
            className="flex h-10 items-center gap-1.5 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black hover:brightness-110"
          >
            {last ? 'Done' : 'Next'} {last ? null : <ArrowRight size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- the What's new page ---

export function WhatsNewPage({ nav }: { nav: (to: string) => void }) {
  const [feed, setFeed] = useState<UpdatesFeed | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    whatsNew
      .feed()
      .then((f) => {
        setFeed(f);
        if (f.unseen.length) whatsNew.seen().then(() => setUnseen(0), () => undefined);
      })
      .catch((e) => setError(message(e)));
  }, []);
  const tourOf = (s: TourStep[]) => {
    nav('/');
    // Let the buy page render before looking for its spots.
    window.setTimeout(() => startTour(s), 400);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section className={`${card} p-6 sm:p-7`}>
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
          <Sparkles size={18} className="text-zener-gold" />
          What’s new
        </p>
        <h1 className="mt-4 text-2xl font-bold">What’s new</h1>
        <p className="mt-1.5 text-sm text-white/55">Everything we’ve added or changed. If something moved, this is where to look.</p>
        <button type="button" onClick={() => tourOf(WELCOME_TOUR)} className="mt-5 flex h-10 items-center gap-2 rounded-xl border border-white/[0.1] px-4 text-sm font-semibold hover:border-white/25">
          Take the welcome tour again <ArrowRight size={15} />
        </button>
      </section>
      {error ? <p className="text-sm text-zener-danger">{error}</p> : null}
      {!feed ? null : feed.updates.length === 0 ? (
        <p className="text-sm text-white/45">Nothing here yet. Updates will appear as we ship them.</p>
      ) : (
        feed.updates.map((u) => (
          <article key={u.id} className="border-t border-white/[0.07] pt-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40">{updateDate(u.published_at)}</p>
            <h2 className="mt-2 text-lg font-bold">{u.title}</h2>
            {u.summary ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/60">{u.summary}</p> : null}
            {u.items.length ? (
              <div className="mt-4 space-y-2.5">
                {u.items.map((it, i) => (
                  <UpdateItemCard key={i} tag={it.tag} title={it.title} body={it.body} />
                ))}
              </div>
            ) : null}
            {updateSteps(u).length ? (
              <button type="button" onClick={() => tourOf(updateSteps(u))} className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-zener-gold hover:brightness-110">
                Show me <ArrowRight size={15} />
              </button>
            ) : null}
          </article>
        ))
      )}
    </div>
  );
}
