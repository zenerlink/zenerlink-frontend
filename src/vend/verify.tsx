import { useEffect, useState } from 'react';
import { BadgeCheck, Check, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import type { User, VerifyChannels } from '../lib/api';
import { card, inputCls, message } from './kit';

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

export function VerificationCard({ user, onUser }: { user: User; onUser: (u: User) => void }) {
  const [channels, setChannels] = useState<VerifyChannels | null>(null);
  useEffect(() => {
    api
      .me()
      .then((r) => setChannels(r.verify_channels ?? { email: false, phone: false }))
      .catch(() => setChannels({ email: false, phone: false }));
  }, []);
  const verified = isVerified(user);
  const steps = [user.email_verified, user.phone_verified].filter(Boolean).length;

  return (
    <section id="verification" className={`${card} p-6`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <ShieldCheck size={18} className={verified ? 'text-zener-success' : 'text-zener-gold'} /> Verification
          </h2>
          <p className="mt-1 text-sm text-white/45">
            {verified
              ? 'You are a verified user. Your email and phone are confirmed.'
              : 'Confirm your email and phone to become a verified user. It helps us reach you about your purchases and keeps your account safe.'}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${verified ? 'bg-zener-success/12 text-zener-success' : 'bg-white/[0.06] text-white/60'}`}>
          {verified ? 'Verified' : `${steps} of 2 done`}
        </span>
      </div>
      <div className="mt-5 divide-y divide-white/[0.06] rounded-xl border border-white/[0.07]">
        <VerifyRow
          channel="email"
          icon={<Mail size={16} />}
          label="Email"
          value={user.email}
          verified={!!user.email_verified}
          available={channels?.email}
          onUser={onUser}
        />
        <VerifyRow
          channel="phone"
          icon={<Phone size={16} />}
          label="Phone"
          value={user.phone}
          verified={!!user.phone_verified}
          available={channels?.phone}
          missing={!user.phone ? 'Add your phone number above first.' : undefined}
          onUser={onUser}
        />
      </div>
    </section>
  );
}

function VerifyRow({
  channel,
  icon,
  label,
  value,
  verified,
  available,
  missing,
  onUser,
}: {
  channel: 'email' | 'phone';
  icon: React.ReactNode;
  label: string;
  value: string;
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

  let action: React.ReactNode = null;
  if (verified) {
    action = (
      <span className="flex items-center gap-1 text-xs font-bold text-zener-success">
        <Check size={14} /> Verified
      </span>
    );
  } else if (missing) {
    action = <span className="text-right text-xs text-white/40">{missing}</span>;
  } else if (available === false) {
    action = <span className="text-right text-xs text-white/40">Coming soon</span>;
  } else if (!sentTo) {
    action = (
      <button
        type="button"
        disabled={busy !== '' || available === undefined}
        onClick={() => void send()}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-zener-gold px-3 text-xs font-bold text-black hover:brightness-110 disabled:opacity-50"
      >
        {busy === 'send' ? <Loader2 size={14} className="animate-spin" /> : null} Send code
      </button>
    );
  }

  return (
    <div className="px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${verified ? 'bg-zener-success/12 text-zener-success' : 'bg-white/[0.05] text-white/60'}`}>{icon}</span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{label}</span>
            <span className="block truncate text-xs text-white/45">{value || 'Not added'}</span>
          </span>
        </span>
        {action}
      </div>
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
              className={`${inputCls} min-w-0 flex-1 text-center font-mono tracking-[0.35em]`}
            />
            <button
              type="submit"
              disabled={code.length !== 6 || busy !== ''}
              className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-zener-gold px-4 text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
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
    </div>
  );
}
