import { useEffect, useState } from 'react';
import { BadgeCheck, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { User, VerifyChannels } from '../lib/api';
import { DetailRow, Pill, message, rowInput, textBtn } from './kit';

// A verified user has confirmed both their email and their phone with a code
// sent there. Identity (BVN/NIN) is separate: it raises the account's limits.

export const isVerified = (u: User) => !!u.email_verified && !!u.phone_verified;

export function VerifiedBadge({ user, className = '' }: { user: User; className?: string }) {
  if (!isVerified(user)) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-zener-success/12 px-2 py-0.5 text-[11px] font-bold text-zener-success ${className}`}>
      <BadgeCheck size={13} /> Verified
    </span>
  );
}

// The email and phone rows of the profile's Security card: confirmed, or a
// "Send code" button that opens the code entry under the row.
export function VerifyRows({ user, onUser }: { user: User; onUser: (u: User) => void }) {
  const [channels, setChannels] = useState<VerifyChannels | null>(null);
  useEffect(() => {
    api
      .me()
      .then((r) => setChannels(r.verify_channels ?? { email: false, phone: false }))
      .catch(() => setChannels({ email: false, phone: false }));
  }, []);
  return (
    <>
      {user.email ? (
        <VerifyRow channel="email" label="Email verification" verified={!!user.email_verified} available={channels?.email} onUser={onUser} />
      ) : null}
      <VerifyRow
        channel="phone"
        label="Phone verification"
        verified={!!user.phone_verified}
        available={channels?.phone}
        missing={!user.phone ? 'Add your phone number first' : undefined}
        onUser={onUser}
      />
    </>
  );
}

function VerifyRow({
  channel,
  label,
  verified,
  available,
  missing,
  onUser,
}: {
  channel: 'email' | 'phone';
  label: string;
  verified: boolean;
  available: boolean | undefined;
  missing?: string;
  onUser: (u: User) => void;
}) {
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState<'' | 'send' | 'check'>('');
  const [error, setError] = useState('');
  const [wait, setWait] = useState(0);
  useEffect(() => {
    if (wait <= 0) return;
    const t = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(t);
  }, [wait]);

  const send = async () => {
    setBusy('send');
    setError('');
    try {
      const r = await api.sendVerifyCode(channel);
      setSentTo(r.sent_to);
      setCode('');
      setWait(60);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy('');
    }
  };
  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('check');
    setError('');
    try {
      onUser(await api.confirmVerifyCode(channel, code));
      setSentTo('');
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy('');
    }
  };

  let value: React.ReactNode;
  if (verified) value = <Pill tone="success">Verified</Pill>;
  else if (missing) value = <span className="text-xs font-normal text-white/40">{missing}</span>;
  else if (available === false) value = <Pill tone="muted">Coming soon</Pill>;
  else
    value = (
      <span className="flex flex-wrap items-center gap-3">
        <Pill tone="muted">Not verified</Pill>
        {!sentTo ? (
          <button type="button" disabled={busy !== '' || available === undefined} onClick={() => void send()} className={`${textBtn} flex items-center gap-1`}>
            {busy === 'send' ? <Loader2 size={12} className="animate-spin" /> : null} Send code
          </button>
        ) : null}
      </span>
    );

  const below = (
    <>
      {sentTo && !verified ? (
        <form onSubmit={(e) => void check(e)} className="mt-3 space-y-2">
          <p className="text-xs text-white/55">
            We sent a 6-digit code to <span className="font-semibold text-white/80">{sentTo}</span>. It expires in 10 minutes.
          </p>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              aria-label={`${label} code`}
              className={`${rowInput} min-w-0 flex-1 text-center font-mono tracking-[0.35em]`}
            />
            <button
              type="submit"
              disabled={code.length !== 6 || busy !== ''}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zener-gold px-4 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
            >
              {busy === 'check' ? <Loader2 size={15} className="animate-spin" /> : null} Verify
            </button>
          </div>
          <button type="button" disabled={wait > 0 || busy !== ''} onClick={() => void send()} className="text-xs font-semibold text-white/50 hover:text-white disabled:opacity-50">
            {wait > 0 ? `Send a new code in ${wait}s` : 'Send a new code'}
          </button>
        </form>
      ) : null}
      {error ? <p className="mt-2 text-xs text-zener-danger">{error}</p> : null}
    </>
  );

  return (
    <DetailRow label={label} below={below}>
      {value}
    </DetailRow>
  );
}

// AddEmail is for an account opened on WhatsApp without an email: a code
// goes to the address first, and once it's typed back the email is saved
// (already verified).
export function AddEmail({ onUser }: { onUser: (u: User) => void }) {
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ok = /^\S+@\S+\.\S+$/.test(email.trim());

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      setSentTo((await api.startEmailChange(email.trim())).sent_to);
      setCode('');
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  };
  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onUser(await api.confirmEmailChange(code));
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      {!sentTo ? (
        <form onSubmit={(e) => void send(e)} className="flex gap-2">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-label="Email"
            className={`${rowInput} min-w-0 flex-1`}
          />
          <button
            type="submit"
            disabled={!ok || busy}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zener-gold px-4 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
          >
            {busy ? <Loader2 size={15} className="animate-spin" /> : null} Add email
          </button>
        </form>
      ) : (
        <form onSubmit={(e) => void check(e)} className="space-y-2">
          <p className="text-xs text-white/55">
            We sent a 6-digit code to <span className="font-semibold text-white/80">{sentTo}</span>. It expires in 10 minutes.
          </p>
          <div className="flex gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              aria-label="Email code"
              className={`${rowInput} min-w-0 flex-1 text-center font-mono tracking-[0.35em]`}
            />
            <button
              type="submit"
              disabled={code.length !== 6 || busy}
              className="flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-zener-gold px-4 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : null} Confirm
            </button>
          </div>
          <button type="button" onClick={() => setSentTo('')} className="text-xs font-semibold text-white/50 hover:text-white">
            Use a different email
          </button>
        </form>
      )}
      {error ? <p className="text-xs text-zener-danger">{error}</p> : null}
    </div>
  );
}
