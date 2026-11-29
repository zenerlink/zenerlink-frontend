import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';

// Payment received → token from the DisCo → token ready. Real PayRep
// purchases (19–29 Nov 2026) took 8–31 s from payment to token, nearly all
// 22–24 s, so the bar fills over EXPECTED_S and then creeps without finishing.
const EXPECTED_S = 25;
const SLOW_S = 45;

type Props = {
  // Short DisCo name, e.g. AEDC.
  disco: string;
  // When the money arrived; null while still waiting for it.
  paidAt: string | number | null;
  // When the token came back; set once done.
  vendedAt?: string | null;
  done: boolean;
  // Shown instead of the countdown once the DisCo is slow (from the API).
  slowNote?: string;
};

export function VendProgress({ disco, paidAt, vendedAt, done, slowNote }: Props) {
  const paid = paidAt == null ? NaN : typeof paidAt === 'number' ? paidAt : Date.parse(paidAt);
  const active = !Number.isNaN(paid) && !done;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [active]);

  // The clock may run a little ahead of the server; never show negative time.
  const elapsed = active ? Math.max(0, (now - paid) / 1000) : 0;
  const pct = done ? 100 : active ? fill(elapsed) : 0;
  const vended = vendedAt ? Date.parse(vendedAt) : NaN;
  const took = done && !Number.isNaN(paid) && !Number.isNaN(vended) ? Math.max(1, Math.round((vended - paid) / 1000)) : null;
  const short = disco || 'your DisCo';

  const steps = [
    { label: 'Payment received', state: Number.isNaN(paid) ? 'active' : 'done', time: Number.isNaN(paid) ? '' : clock(paid) },
    { label: `Token from ${short}`, state: done ? 'done' : active ? 'active' : 'todo', time: took !== null ? `in ${took}s` : '' },
    { label: 'Token ready', state: done ? 'done' : 'todo', time: done && !Number.isNaN(vended) ? clock(vended) : '' },
  ] as const;

  let note = '';
  if (active) {
    if (elapsed >= SLOW_S) note = slowNote || `${short} is taking longer than usual. Your money is safe: the token will appear here and in Transactions.`;
    else if (elapsed >= EXPECTED_S) note = 'Almost there…';
    else note = `Getting your token from ${short} · about ${Math.ceil(EXPECTED_S - elapsed)}s left`;
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-5 sm:px-6" role="status" aria-live="polite">
      <ol className="grid grid-cols-3">
        {steps.map((s, i) => (
          <li key={i} className="relative flex flex-col items-center text-center">
            {i > 0 ? (
              <span className="absolute left-[calc(-50%+22px)] right-[calc(50%+22px)] top-[15px] h-[2px] overflow-hidden rounded-full bg-white/10" aria-hidden>
                <span
                  className="block h-full rounded-full bg-zener-gold transition-[width] duration-300 ease-linear"
                  style={{ width: `${i === 1 ? (Number.isNaN(paid) ? 0 : 100) : pct}%` }}
                />
              </span>
            ) : null}
            <span
              className={`relative grid h-8 w-8 place-items-center rounded-full ${
                s.state === 'done'
                  ? 'bg-zener-success text-black'
                  : s.state === 'active'
                    ? 'bg-zener-gold/15 text-zener-gold ring-1 ring-zener-gold/50'
                    : 'bg-white/[0.06] text-white/30'
              }`}
            >
              {s.state === 'done' ? <Check size={16} strokeWidth={3} /> : s.state === 'active' ? <Loader2 size={16} className="animate-spin" /> : <span className="text-xs font-bold">{i + 1}</span>}
            </span>
            <span className={`mt-2.5 px-1 text-[13px] font-semibold leading-tight ${s.state === 'todo' ? 'text-white/35' : 'text-white/85'}`}>{s.label}</span>
            <span className="mt-1 h-4 text-[11px] tabular-nums text-white/40">{s.time}</span>
          </li>
        ))}
      </ol>
      {active ? (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
            <div className="h-full rounded-full bg-zener-gold transition-[width] duration-300 ease-linear" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2.5 text-center text-sm text-white/60">{note}</p>
        </div>
      ) : null}
    </div>
  );
}

// 0 → 90% over the expected time, then creeping toward 97% without finishing.
function fill(s: number): number {
  if (s <= EXPECTED_S) return (s / EXPECTED_S) * 90;
  return 90 + 7 * (1 - Math.exp(-(s - EXPECTED_S) / 30));
}

const clock = (ms: number) => new Date(ms).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
