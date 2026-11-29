import { useState } from 'react';
import { Loader2, Mail, X } from 'lucide-react';
import { inputCls } from './kit';

// Several email addresses as chips: type an address and press Enter, comma or
// space (or paste a list). Up to `max` addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EmailsField({
  onSend,
  sending,
  max = 5,
  placeholder = 'their@email.com',
  initial = [],
}: {
  onSend: (emails: string[]) => void;
  sending: boolean;
  max?: number;
  placeholder?: string;
  initial?: string[];
}) {
  const [list, setList] = useState<string[]>(initial);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const add = (text: string) => {
    const parts = text.split(/[\s,;]+/).map((p) => p.trim().toLowerCase()).filter(Boolean);
    if (!parts.length) return true;
    const bad = parts.find((p) => !EMAIL.test(p));
    if (bad) {
      setError(`"${bad}" isn't a valid email address.`);
      return false;
    }
    const next = [...list];
    for (const p of parts) if (!next.includes(p)) next.push(p);
    if (next.length > max) {
      setError(`You can send to up to ${max} addresses at a time.`);
      return false;
    }
    setList(next);
    setError('');
    return true;
  };
  const remove = (e: string) => setList((l) => l.filter((x) => x !== e));

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (draft.trim() && !add(draft)) return;
    setDraft('');
    const all = draft.trim() ? Array.from(new Set([...list, ...draft.split(/[\s,;]+/).map((p) => p.trim().toLowerCase()).filter(Boolean)])) : list;
    if (all.length) onSend(all);
  };
  const count = list.length + (draft.trim() ? 1 : 0);

  return (
    <form onSubmit={submit}>
      <div className="flex gap-2">
        <div className={`${inputCls} flex h-auto min-h-[48px] min-w-0 flex-1 flex-wrap items-center gap-1.5 py-2 focus-within:border-zener-gold/70`} onClick={(e) => (e.currentTarget.querySelector('input') as HTMLInputElement | null)?.focus()}>
          {list.map((e) => (
            <span key={e} className="inline-flex max-w-full items-center gap-1 rounded-lg bg-white/[0.08] py-1 pl-2.5 pr-1 text-sm">
              <span className="truncate">{e}</span>
              <button type="button" onClick={() => remove(e)} aria-label={`Remove ${e}`} className="rounded p-0.5 text-white/50 hover:bg-white/10 hover:text-white">
                <X size={13} />
              </button>
            </span>
          ))}
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            multiple
            value={draft}
            onChange={(e) => {
              const v = e.target.value;
              if (/[\s,;]$/.test(v)) {
                if (add(v)) setDraft('');
                else setDraft(v.replace(/[\s,;]+$/, ''));
              } else setDraft(v);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && draft.trim()) {
                e.preventDefault();
                if (add(draft)) setDraft('');
              } else if (e.key === 'Backspace' && !draft && list.length) {
                remove(list[list.length - 1]);
              }
            }}
            onPaste={(e) => {
              const t = e.clipboardData.getData('text');
              if (/[\s,;]/.test(t.trim())) {
                e.preventDefault();
                if (add(t)) setDraft('');
              }
            }}
            onBlur={() => draft.trim() && add(draft) && setDraft('')}
            placeholder={list.length ? 'Add another' : placeholder}
            className="min-w-[8rem] flex-1 bg-transparent py-1 outline-none placeholder:text-white/30"
            aria-label="Email addresses"
          />
        </div>
        <button
          type="submit"
          disabled={sending || !count}
          className="flex shrink-0 items-center gap-2 self-start rounded-xl bg-white/[0.07] px-4 py-3.5 text-sm font-bold hover:bg-white/[0.12] disabled:opacity-40"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />} Send
        </button>
      </div>
      <p className={`mt-1.5 text-xs ${error ? 'text-zener-danger' : 'text-white/35'}`}>{error || `Separate addresses with a comma or Enter. Up to ${max}.`}</p>
    </form>
  );
}
