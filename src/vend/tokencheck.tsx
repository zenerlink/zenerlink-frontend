import { useState } from 'react';
import { Check, Loader2, X } from 'lucide-react';
import { account, type GuestOrder, type TokenProblem } from '../lib/api';
import { card, inputCls, message } from './kit';

// "Did your token load?" A DisCo meter is offline, so nobody but the customer
// knows whether the token went in. Yes marks it used (struck through); no
// asks what the meter shows and opens a support ticket.

export const TOKEN_PROBLEMS: { key: TokenProblem; label: string; tip?: string }[] = [
  { key: 'reject', label: 'Reject / Invalid', tip: 'Check that the meter number above is the one on your meter, then enter the 20 digits again slowly.' },
  { key: 'used', label: 'Says Used', tip: '"Used" means this token was already entered on the meter. Check whether your units went up, or whether someone else entered it.' },
  { key: 'key_change', label: 'Asks for key change', tip: 'Your meter needs key change tokens from the DisCo first. We will get them for you.' },
  { key: 'wrong_meter', label: 'Wrong meter' },
  { key: 'other', label: 'Something else' },
];

export const tokenProblemLabel = (k?: string) => TOKEN_PROBLEMS.find((p) => p.key === k)?.label ?? k ?? '';

export function TokenCheck({ order, onChange }: { order: GuestOrder; onChange: (o: GuestOrder) => void }) {
  const [picking, setPicking] = useState(false);
  const [problem, setProblem] = useState<TokenProblem | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (order.token_loaded_at) return null;

  const send = async (body: { loaded: boolean; problem?: TokenProblem; note?: string }) => {
    setBusy(true);
    setError('');
    try {
      onChange(await account.tokenCheck(order.id, body));
      setPicking(false);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  if (order.token_problem && !picking) {
    const tip = TOKEN_PROBLEMS.find((p) => p.key === order.token_problem)?.tip;
    return (
      <section className={`${card} space-y-3 p-5 text-sm`}>
        <p className="font-bold">You told us the meter shows: {tokenProblemLabel(order.token_problem)}</p>
        {tip ? <p className="text-white/60">{tip}</p> : null}
        <p className="text-white/60">Our support team has your report and will reply under Help.</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => void send({ loaded: true })}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-zener-success/40 text-sm font-semibold text-zener-success hover:bg-zener-success/10 disabled:opacity-50"
        >
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} It has loaded now
        </button>
        {error ? <p className="text-zener-danger">{error}</p> : null}
      </section>
    );
  }

  return (
    <section className={`${card} p-5`}>
      <p className="text-sm font-bold">Did the token load on your meter?</p>
      {!picking ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void send({ loaded: true })}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-zener-gold text-sm font-bold text-black hover:brightness-110 disabled:opacity-50"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Yes, it loaded
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => setPicking(true)}
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.1] text-sm font-semibold text-white/75 hover:border-zener-danger/50 hover:text-zener-danger disabled:opacity-50"
          >
            <X size={16} /> No, it didn't
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="text-sm text-white/60">What does the meter show when you enter it?</p>
          <div className="flex flex-wrap gap-2">
            {TOKEN_PROBLEMS.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={problem === p.key}
                onClick={() => setProblem(p.key)}
                className={`h-10 rounded-lg border px-3.5 text-sm font-semibold transition ${
                  problem === p.key ? 'border-zener-gold/60 bg-zener-gold/10 text-zener-gold' : 'border-white/[0.08] text-white/60 hover:border-white/20 hover:text-white'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 300))}
            rows={2}
            placeholder="Anything else? e.g. the exact message on the meter (optional)"
            className={`${inputCls} h-auto py-3 text-sm`}
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPicking(false)}
              className="h-11 rounded-xl border border-white/[0.1] text-sm font-semibold text-white/60 hover:text-white"
            >
              Back
            </button>
            <button
              type="button"
              disabled={busy || !problem}
              onClick={() => problem && void send({ loaded: false, problem, note: note.trim() })}
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-zener-gold text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : null} Tell support
            </button>
          </div>
        </div>
      )}
      {error ? <p className="mt-2 text-sm text-zener-danger">{error}</p> : null}
    </section>
  );
}
