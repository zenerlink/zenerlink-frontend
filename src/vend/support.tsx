import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Headset, Loader2, Mail, MessageCircle, MessagesSquare, Phone, Plus, Send, Star, X } from 'lucide-react';
import { api, support } from '../lib/api';
import type { PublicRatings, Ticket, User } from '../lib/api';
import { useBrand } from '../lib/brand';
import { TELEGRAM_HANDLE, TELEGRAM_URL } from '../seo/site';
import { ErrorBox, PageTitle, Spinner, card, inputCls, message, shortDate } from './kit';

// Help & contact: ways to reach the team (live chat, WhatsApp, email, phone),
// the customer's own support conversations, ratings, and answers to common
// questions. /help and /contact show this page.

// Tawk.to live chat, "<property id>/<widget id>". Without it, "Live chat"
// opens a conversation with the team here instead.
const TAWK_ID = (import.meta.env.VITE_TAWK_ID as string | undefined)?.trim() || '';

type TawkWindow = Window & { Tawk_API?: { maximize?: () => void; onLoad?: () => void; visitor?: { name: string; email: string } }; Tawk_LoadStart?: Date };

function openTawk(user: User) {
  const w = window as TawkWindow;
  if (w.Tawk_API?.maximize) return w.Tawk_API.maximize();
  w.Tawk_API = w.Tawk_API || {};
  w.Tawk_API.visitor = { name: user.name || user.email || user.phone, email: user.email };
  w.Tawk_API.onLoad = () => w.Tawk_API?.maximize?.();
  w.Tawk_LoadStart = new Date();
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://embed.tawk.to/${TAWK_ID}`;
  s.setAttribute('crossorigin', '*');
  document.body.appendChild(s);
}

// 0803 123 4567 / +234 803 123 4567 → 2348031234567 for wa.me links.
const waNumber = (p: string) => {
  const d = p.replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) return `234${d.slice(1)}`;
  return d;
};

const FAQS: [string, [string, string][]][] = [
  [
    'Buying electricity',
    [
      ['How long does a token take?', 'Usually about 25 seconds after your payment lands. The order page shows each step. If the DisCo is slow, we keep trying and the token appears on the order page and in Transactions.'],
      ['I paid but have no token', 'Don’t pay again. Open the order from Transactions: we keep asking the DisCo for 24 hours. If the DisCo can’t complete it, your money comes back to your wallet. Still stuck? Message us below with the order reference.'],
      ['Where do I enter the token?', 'Type the 20 digits on your meter keypad and press Enter (or #, depending on your meter).'],
      ['Why are my units different from the estimate?', 'The estimate uses the Band A rate after 7.5% VAT. Your DisCo works out the final units from your tariff band, so customers on Bands B–E usually get more. The units on your receipt are the DisCo’s figure.'],
      ['Can I buy for someone else?', 'Yes. Enter their meter number: we show the name on the meter before you pay.'],
      ['Someone bought units for my meter on another app. Can I see them here?', 'Not automatically. Tokens bought on other apps go to the person who bought them, and the DisCo doesn’t tell us. Your meter’s display always shows the real balance.'],
    ],
  ],
  [
    'Payments and wallet',
    [
      ['I sent a transfer but it isn’t in my wallet', 'Transfers usually land within a minute. If it’s been longer, use “Sent money but it’s not in your wallet?” on the Wallet page so we can trace it with the bank.'],
      ['Are there any fees?', 'You see the full amount, including any fee, before you pay. Wallet purchases have no extra charge.'],
      ['How do I withdraw from my wallet?', 'On the Wallet page, choose Withdraw. You need to verify your identity (BVN or NIN) on your Profile first.'],
    ],
  ],
  [
    'Your account',
    [
      ['How do I become a verified user?', 'On your Profile, confirm your email and phone with the codes we send you. Verifying your identity (BVN or NIN) as well raises your limits.'],
      ['I forgot my password', 'Sign out, then choose “Forgot password” on the sign-in page. We’ll email you a link to set a new one.'],
    ],
  ],
];

export function HelpPage({ user }: { user: User }) {
  const brand = useBrand();
  const threadsRef = useRef<HTMLDivElement>(null);
  const [startNew, setStartNew] = useState(0);
  const phone = brand.support_phone?.trim() || '';
  const wa = phone ? `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(`Hi ${brand.display_name}, I need help with my account (${user.email || user.phone}).`)}` : '';
  const chatHere = () => {
    setStartNew((n) => n + 1);
    threadsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PageTitle title="Help & contact" sub="Talk to our team, follow up on a message, or find a quick answer." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ContactCard
          icon={<MessagesSquare size={20} />}
          title="Live chat"
          sub={TAWK_ID ? 'Chat with our team now' : 'Message our team here'}
          onClick={() => (TAWK_ID ? openTawk(user) : chatHere())}
          primary
        />
        {wa ? <ContactCard icon={<MessageCircle size={20} />} title="WhatsApp" sub="Chat on WhatsApp" href={wa} external /> : null}
        {brand.display_name.toUpperCase() === 'ZENERLINK' ? (
          <ContactCard icon={<Send size={20} />} title="Telegram" sub={`Chat with @${TELEGRAM_HANDLE}`} href={TELEGRAM_URL} external />
        ) : null}
        {brand.support_email ? <ContactCard icon={<Mail size={20} />} title="Email" sub={brand.support_email} href={`mailto:${brand.support_email}`} /> : null}
        {phone ? <ContactCard icon={<Phone size={20} />} title="Call us" sub={phone} href={`tel:${phone.replace(/\s/g, '')}`} /> : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div ref={threadsRef} className="min-w-0 scroll-mt-24">
          <Conversations startNew={0} chat />
        </div>
        <RatingsCard />
      </div>

      <h2 className="mb-3 mt-10 text-lg font-bold">Common questions</h2>
      <div className="space-y-6">
        {FAQS.map(([group, items]) => (
          <section key={group}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/40">{group}</p>
            <div className={`${card} divide-y divide-white/[0.06]`}>
              {items.map(([q, a]) => (
                <details key={q} className="group px-5 py-4 sm:px-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white/90">
                    {q}
                    <ChevronDown size={16} className="shrink-0 text-white/40 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-white/55">{a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function ContactCard({
  icon,
  title,
  sub,
  href,
  onClick,
  external,
  primary,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  href?: string;
  onClick?: () => void;
  external?: boolean;
  primary?: boolean;
}) {
  const cls = `${card} group flex min-w-0 flex-col gap-3 p-4 text-left transition hover:border-zener-gold/40 sm:p-5`;
  const body = (
    <>
      <span className={`grid h-10 w-10 place-items-center rounded-xl ${primary ? 'bg-zener-gold text-black' : 'bg-white/[0.06] text-white/80 group-hover:text-zener-gold'}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-bold">{title}</span>
        <span className="block truncate text-xs text-white/50">{sub}</span>
      </span>
    </>
  );
  if (href)
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {body}
      </a>
    );
  return (
    <button type="button" onClick={onClick} className={cls}>
      {body}
    </button>
  );
}

const STATUS: Record<Ticket['status'], [string, string]> = {
  open: ['Waiting for us', 'text-zener-warn'],
  in_progress: ['We’re on it', 'text-zener-gold'],
  resolved: ['Answered', 'text-zener-success'],
  closed: ['Closed', 'text-white/40'],
};

const TOPICS = ['Payment or token', 'Wallet or transfer', 'My account', 'Something else'];

// The customer's conversations with support: start one, read replies, answer.
function Conversations({ startNew, chat = false }: { startNew: number; chat?: boolean }) {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    support
      .tickets()
      .then((r) => setTickets(r.tickets))
      .catch((e) => setError(message(e)));
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    if (startNew > 0) {
      setOpen(null);
      setComposing(true);
    }
  }, [startNew]);

  if (open) return <Thread id={open} chat={chat} onBack={() => (setOpen(null), load())} />;
  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div>
          <h2 className="text-base font-bold">Your messages</h2>
          <p className="text-xs text-white/45">Replies also show in your notifications.</p>
        </div>
        {!composing ? (
          <button type="button" onClick={() => setComposing(true)} className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-zener-gold px-3 text-xs font-bold text-black hover:brightness-110">
            <Plus size={14} /> New message
          </button>
        ) : null}
      </div>
      {composing ? (
        <NewMessage
          onCancel={() => setComposing(false)}
          onSent={(t) => {
            setComposing(false);
            setTickets((ts) => [t, ...(ts ?? [])]);
            setOpen(t.id);
          }}
        />
      ) : null}
      {error ? (
        <div className="p-5">
          <ErrorBox text={error} />
        </div>
      ) : tickets === null ? (
        <Spinner />
      ) : tickets.length === 0 ? (
        !composing ? <p className="px-5 pb-6 pt-3 text-sm text-white/45 sm:px-6">No messages yet. Write to us any time and we’ll reply here.</p> : null
      ) : (
        <ul className="mt-3 divide-y divide-white/[0.06] border-t border-white/[0.06]">
          {tickets.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setOpen(t.id)} className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-white/[0.02] sm:px-6">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.subject}</span>
                  <span className="block text-xs text-white/40">{shortDate(t.updated_at)}</span>
                </span>
                <span className={`shrink-0 text-xs font-semibold ${STATUS[t.status][1]}`}>{STATUS[t.status][0]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function NewMessage({ onCancel, onSent }: { onCancel: () => void; onSent: (t: Ticket) => void }) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onSent(await support.create(topic, text.trim()));
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  };
  return (
    <form onSubmit={(e) => void send(e)} className="space-y-3 px-5 pb-5 pt-4 sm:px-6">
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTopic(t)}
            className={`h-9 rounded-full border px-3 text-xs font-semibold transition ${topic === t ? 'border-zener-gold/60 bg-zener-gold/10 text-zener-gold' : 'border-white/[0.1] text-white/60 hover:text-white'}`}
          >
            {t}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 4000))}
        rows={4}
        placeholder="Tell us what happened. Include the order reference if it's about a purchase."
        className={`${inputCls} h-auto min-h-[110px] resize-y py-3`}
      />
      {error ? <ErrorBox text={error} /> : null}
      <div className="flex gap-2">
        <button type="submit" disabled={busy || text.trim().length < 3} className="flex h-11 items-center gap-2 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40">
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Send
        </button>
        <button type="button" onClick={onCancel} className="h-11 rounded-xl border border-white/[0.1] px-4 text-sm font-semibold text-white/70 hover:text-white">
          Cancel
        </button>
      </div>
    </form>
  );
}

// One conversation. Checks for replies every 15 seconds while it is open.
export function Thread({ id, onBack, staff = false, chat = false }: { id: string; onBack: () => void; staff?: boolean; chat?: boolean }) {
  const [t, setT] = useState<Ticket | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const count = t?.messages.length ?? 0;
  useEffect(() => {
    let stop = false;
    const load = () =>
      support
        .ticket(id)
        .then((r) => !stop && setT(r))
        .catch((e) => !stop && setError(message(e)));
    void load();
    const timer = window.setInterval(load, 15000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, [id]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [count]);

  const post = async (status = '') => {
    setBusy(true);
    setError('');
    try {
      const body = text.trim();
      setT(staff ? await support.staffReply(id, body, status || (body ? 'resolved' : '')) : await support.reply(id, body, status));
      setText('');
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={chat ? 'overflow-hidden' : `${card} overflow-hidden`}>
      <div className={`flex items-center gap-3 border-b border-white/[0.06] px-4 sm:px-5 ${chat ? 'py-2.5' : 'py-3.5'}`}>
        <button type="button" onClick={onBack} aria-label="Back" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-white/[0.06]">
          <ArrowLeft size={17} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{t?.subject ?? '…'}</p>
          {t ? (
            <p className={`text-xs font-semibold ${STATUS[t.status][1]}`}>
              {STATUS[t.status][0]}
              {staff && t.user_email ? <span className="font-normal text-white/40"> · {t.user_email}</span> : null}
            </p>
          ) : null}
        </div>
        {t && t.status !== 'closed' ? (
          <button type="button" disabled={busy} onClick={() => void post('closed')} className="shrink-0 rounded-lg border border-white/[0.1] px-3 py-2 text-xs font-semibold text-white/60 hover:text-white">
            {staff ? 'Close' : 'Solved'}
          </button>
        ) : null}
      </div>
      {!t && !error ? <Spinner /> : null}
      {t ? (
        <div className={`space-y-2 overflow-y-auto px-3 py-4 sm:px-4 ${chat ? 'max-h-[46vh] bg-[rgb(var(--zener-panel))]' : 'max-h-[52vh]'}`}>
          {t.messages.map((m, i) => {
            const mine = staff ? m.from_staff : !m.from_staff;
            return (
              <div key={i} className={`flex items-end gap-2 ${mine ? 'justify-end' : 'justify-start'}`}>
                {!mine && m.from_staff ? (
                  <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-zener-gold/15 text-[11px] font-bold text-zener-gold">
                    {m.author_avatar ? <img src={m.author_avatar} alt="" className="h-full w-full object-cover" /> : (m.author_name || 'S')[0]}
                  </span>
                ) : null}
                <div
                  className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm leading-6 shadow-sm ${
                    mine ? 'rounded-br-sm bg-zener-gold/20 text-white' : chat ? 'rounded-bl-sm bg-[rgb(var(--zener-black))] text-white/90' : 'rounded-bl-md bg-white/[0.06] text-white/85'
                  }`}
                >
                  {!mine ? (
                    <p className="mb-0.5 text-[11px] font-bold text-zener-gold">
                      {m.from_staff ? (m.author_name ? `${m.author_name} · Support` : 'Support team') : t.user_name || 'Customer'}
                    </p>
                  ) : null}
                  <p className="whitespace-pre-wrap break-words">{m.body}</p>
                  <p className="mt-0.5 text-right text-[10px] text-white/40">
                    {chat ? new Date(m.created_at).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' }) : shortDate(m.created_at)}
                    {chat && mine ? <span className="ml-1 text-zener-gold">✓✓</span> : null}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      ) : null}
      {error ? (
        <div className="px-4 pb-3 sm:px-5">
          <ErrorBox text={error} />
        </div>
      ) : null}
      {t && t.status !== 'closed' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) void post();
          }}
          className="flex gap-2 border-t border-white/[0.06] p-3"
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 4000))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (text.trim()) void post();
              }
            }}
            rows={1}
            placeholder={staff ? 'Reply to the customer…' : 'Write a reply…'}
            className={`${inputCls} h-11 min-w-0 flex-1 resize-none py-2.5`}
          />
          <button type="submit" disabled={busy || !text.trim()} aria-label="Send" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-zener-gold text-black hover:brightness-110 disabled:opacity-40">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </form>
      ) : t ? (
        <p className="border-t border-white/[0.06] px-5 py-3 text-center text-xs text-white/40">This conversation is closed. Start a new message if you need more help.</p>
      ) : null}
    </section>
  );
}

// What customers have rated their purchases. Totals only: comments were not
// written to be published.
function RatingsCard() {
  const [r, setR] = useState<PublicRatings | null>(null);
  useEffect(() => {
    api
      .ratings()
      .then(setR)
      .catch(() => setR(null));
  }, []);
  if (!r) return <section className={`${card} p-6`} />;
  const enough = r.ratings >= 5;
  return (
    <section className={`${card} p-6`}>
      <h2 className="text-base font-bold">Customer ratings</h2>
      {enough ? (
        <>
          <div className="mt-3 flex items-end gap-3">
            <p className="text-4xl font-black tracking-tight">{r.avg_rating.toFixed(1)}</p>
            <div className="pb-1.5">
              <Stars value={r.avg_rating} />
              <p className="mt-0.5 text-xs text-white/45">
                from {r.ratings.toLocaleString('en-NG')} purchase{r.ratings === 1 ? '' : 's'}
              </p>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((n) => {
              const c = r.stars[n - 1] ?? 0;
              return (
                <div key={n} className="flex items-center gap-2 text-xs text-white/50">
                  <span className="w-3 text-right">{n}</span>
                  <Star size={11} className="fill-current text-zener-gold" />
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                    <span className="block h-full rounded-full bg-zener-gold" style={{ width: `${(c / r.ratings) * 100}%` }} />
                  </span>
                  <span className="w-8 text-right tabular-nums">{c}</span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm text-white/50">Ratings show here once a few customers have rated their purchases.</p>
      )}
      <p className="mt-4 text-xs text-white/40">You can rate every purchase from its order page, right after your token arrives.</p>
    </section>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={15} className={i <= Math.round(value) ? 'fill-current text-zener-gold' : 'text-white/20'} />
      ))}
    </span>
  );
}

// Staff: every customer conversation, newest activity first.
export function SupportTab() {
  const [status, setStatus] = useState<'' | Ticket['status']>('open');
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setTickets(null);
    support
      .all(status)
      .then((r) => setTickets(r.tickets))
      .catch((e) => setError(message(e)));
  }, [status]);
  useEffect(load, [load]);
  if (open) return <Thread id={open} staff onBack={() => (setOpen(null), load())} />;
  return (
    <section className={`${card} overflow-hidden`}>
      <div className="flex flex-wrap gap-2 p-4">
        {(
          [
            ['open', 'Waiting for us'],
            ['in_progress', 'In progress'],
            ['resolved', 'Answered'],
            ['closed', 'Closed'],
            ['', 'All'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setStatus(k)}
            className={`h-9 rounded-full border px-3 text-xs font-semibold ${status === k ? 'border-zener-gold/60 bg-zener-gold/10 text-zener-gold' : 'border-white/[0.1] text-white/60 hover:text-white'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? (
        <div className="p-4">
          <ErrorBox text={error} />
        </div>
      ) : tickets === null ? (
        <Spinner />
      ) : tickets.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-white/45">No conversations here.</p>
      ) : (
        <ul className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
          {tickets.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setOpen(t.id)} className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-white/[0.02]">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{t.subject}</span>
                  <span className="block truncate text-xs text-white/40">
                    {t.user_name || t.user_email} · {t.user_email} · {shortDate(t.updated_at)}
                  </span>
                </span>
                <span className={`shrink-0 text-xs font-semibold ${STATUS[t.status][1]}`}>{STATUS[t.status][0]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// SupportBubble: a "Chat with us" button on every signed-in page. Opens the
// customer's conversations with the support team in a small panel.
export function SupportBubble() {
  const [open, setOpen] = useState(false);
  const [team, setTeam] = useState<{ name: string; avatar?: string }[]>([]);
  const brand = useBrand();
  useEffect(() => {
    if (open && !team.length) support.team().then((r) => setTeam(r.team)).catch(() => undefined);
  }, [open]);
  return (
    <>
      {open ? (
        <div className="fixed inset-x-3 bottom-[calc(8.5rem+env(safe-area-inset-bottom))] z-50 lg:bottom-24 max-h-[78vh] overflow-y-auto rounded-2xl border border-white/[0.08] bg-[rgb(var(--zener-black))] shadow-2xl sm:inset-x-auto sm:right-6 sm:w-[400px]">
          <div className="flex items-center justify-between gap-3 rounded-t-2xl bg-zener-gold px-4 py-3 text-black">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex shrink-0 -space-x-3">
                {(team.length ? team.slice(0, 3) : [{ name: brand.display_name || 'Z' }]).map((a, i) => (
                  <span key={i} className="grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-zener-gold bg-black/15 text-sm font-bold">
                    {'avatar' in a && a.avatar ? <img src={a.avatar} alt="" className="h-full w-full object-cover" /> : a.name[0]}
                  </span>
                ))}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-bold">{brand.display_name || 'Zenerlink'} Support</span>
                <span className="flex items-center gap-1.5 truncate text-xs text-black/70">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#25D366]" />
                  {team.length ? `${team.map((a) => a.name).slice(0, 3).join(', ')} · usually reply within the hour` : 'Online · usually replies within the hour'}
                </span>
              </span>
            </span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-full hover:bg-black/10">
              <X size={18} />
            </button>
          </div>
          <div className="bg-[rgb(var(--zener-black))] pb-2 [&>section]:rounded-none [&>section]:border-0 [&>section]:bg-transparent">
            <Conversations startNew={0} chat />
          </div>
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close support chat' : 'Chat with support'}
        data-tour="chat"
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-50 flex h-12 items-center gap-2 rounded-full bg-zener-gold px-4 text-sm font-bold text-black shadow-xl transition hover:brightness-110 sm:right-6 lg:bottom-6 lg:h-14 lg:px-5"
      >
        {open ? <X size={20} /> : <Headset size={20} />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Chat with us'}</span>
      </button>
    </>
  );
}
