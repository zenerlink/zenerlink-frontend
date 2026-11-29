import { useState } from "react";
import { ArrowUp, Loader2, X } from "lucide-react";

// Several email addresses as chips: type an address and press Enter, comma or
// space (or paste a list). Up to `max` addresses.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EmailsField({
  onSend,
  sending,
  max = 5,
  placeholder = "Add emails",
  initial = [],
}: {
  onSend: (emails: string[]) => void;
  sending: boolean;
  max?: number;
  placeholder?: string;
  initial?: string[];
}) {
  const [list, setList] = useState<string[]>(initial);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const add = (text: string) => {
    const parts = text
      .split(/[\s,;]+/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);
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
    setError("");
    return true;
  };
  const remove = (e: string) => setList((l) => l.filter((x) => x !== e));

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (draft.trim() && !add(draft)) return;
    setDraft("");
    const all = draft.trim()
      ? Array.from(
          new Set([
            ...list,
            ...draft
              .split(/[\s,;]+/)
              .map((p) => p.trim().toLowerCase())
              .filter(Boolean),
          ]),
        )
      : list;
    if (all.length) onSend(all);
  };
  const count = list.length + (draft.trim() ? 1 : 0);

  return (
    <form onSubmit={submit}>
      <div
        className="flex min-h-[48px] w-full cursor-text items-end gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] py-1.5 pl-2 pr-1.5 transition focus-within:border-zener-gold/60"
        onClick={(e) =>
          (
            e.currentTarget.querySelector("input") as HTMLInputElement | null
          )?.focus()
        }
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 self-center">
          {list.map((e) => (
            <span
              key={e}
              className="inline-flex max-w-[14rem] items-center gap-1 rounded-full bg-white/[0.07] py-1 pl-3 pr-1.5 text-[13px] text-white/85"
            >
              <span className="truncate">{e}</span>
              <button
                type="button"
                onClick={() => remove(e)}
                aria-label={`Remove ${e}`}
                className="grid h-4 w-4 place-items-center rounded-full text-white/40 hover:bg-white/15 hover:text-white"
              >
                <X size={11} strokeWidth={2.5} />
              </button>
            </span>
          ))}
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            multiple
          size={1}
            value={draft}
            onChange={(e) => {
              const v = e.target.value;
              if (/[\s,;]$/.test(v)) {
                if (add(v)) setDraft("");
                else setDraft(v.replace(/[\s,;]+$/, ""));
              } else setDraft(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && draft.trim()) {
                e.preventDefault();
                if (add(draft)) setDraft("");
              } else if (e.key === "Backspace" && !draft && list.length) {
                remove(list[list.length - 1]);
              }
            }}
            onPaste={(e) => {
              const t = e.clipboardData.getData("text");
              if (/[\s,;]/.test(t.trim())) {
                e.preventDefault();
                if (add(t)) setDraft("");
              }
            }}
            onBlur={() => draft.trim() && add(draft) && setDraft("")}
            placeholder={list.length ? "" : placeholder}
            className="h-8 w-0 min-w-[5rem] flex-1 bg-transparent px-2 text-[15px] text-white outline-none placeholder:text-white/30"
            aria-label="Email addresses"
          />
        </div>
        <button
          type="submit"
          disabled={sending || !count}
          aria-label="Send"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-zener-gold text-black transition hover:brightness-110 disabled:bg-white/[0.08] disabled:text-white/30"
        >
          {sending ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <ArrowUp size={17} strokeWidth={2.5} />
          )}
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-zener-danger">{error}</p>
      ) : null}
    </form>
  );
}

// "Sent to Ada" / "Sent to 3 people", plus any address that didn't go.
export function sentLabel(r: {
  sent?: string[];
  sent_to: string;
  failed?: { email: string; message: string }[];
}) {
  const sent = r.sent ?? r.sent_to.split(", ").filter(Boolean);
  const ok =
    sent.length === 1 ? `Sent to ${sent[0]}` : `Sent to ${sent.length} people`;
  if (!r.failed?.length) return ok;
  return `${ok}. Not sent to ${r.failed.map((f) => `${f.email}: ${f.message}`).join("; ")}`;
}
