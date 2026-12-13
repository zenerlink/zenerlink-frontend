import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, MessageSquare, Send, ShieldCheck } from "lucide-react";
import { ApiError, fix } from "../lib/api";
import type { FixJob, FixMessage } from "../lib/api";
import { STATUS } from "./fix";
import { ErrorBox, PageTitle, Pill, Spinner, card, inputCls, message } from "./kit";
import type { Nav } from "./links";

// Messages between the customer and their electricians, one conversation per
// job. Before the job is paid the server hides phone numbers and emails.

type Props = { nav: Nav; jobId: string | null; onRead: () => void };

const HIDDEN = "[contact hidden until the job is paid]";
const closed = (j: FixJob) => j.status === "cancelled" || j.status === "declined";
const unpaid = (j: FixJob) => j.status === "requested" || j.status === "quoted";
const when = (j: FixJob) => j.last_message_at || j.created_at;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

// List times: the time today, the weekday this week, else the date.
function listTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  if (now.getTime() - d.getTime() < 6 * 86400000)
    return d.toLocaleDateString("en-NG", { weekday: "short" });
  return d.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

// Bubble times: the time today, else the date and time.
function bubbleTime(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === new Date().toDateString()) return time;
  return `${d.toLocaleDateString("en-NG", { day: "numeric", month: "short" })}, ${time}`;
}

function Initials({ name, size = "h-10 w-10 text-[13px]" }: { name: string; size?: string }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-zener-gold/15 font-bold text-zener-gold ${size}`}>
      {initials(name)}
    </span>
  );
}

function StatusPill({ job }: { job: FixJob }) {
  const [label, tone] = STATUS[job.status] ?? [job.status, "muted"];
  return <Pill tone={tone}>{label}</Pill>;
}

export function MessagesPage({ nav, jobId, onRead }: Props) {
  const [jobs, setJobs] = useState<FixJob[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fix
      .jobs()
      .then((r) => {
        setJobs(r.jobs);
        setError("");
      })
      .catch((e) => setError(message(e)));
  }, []);

  useEffect(() => {
    load();
    const t = window.setInterval(load, 30000);
    return () => window.clearInterval(t);
  }, [load]);

  const read = useCallback(() => {
    load();
    onRead();
  }, [load, onRead]);

  if (jobs === null && !error) return <Spinner />;

  const list = (jobs ?? [])
    .filter((j) => !closed(j) || !!j.last_message_at)
    .sort((a, b) => when(b).localeCompare(when(a)));
  const open = jobId ? (jobs ?? []).find((j) => j.id === jobId) ?? null : null;

  if (jobs && !list.length && !open) {
    return (
      <>
        <PageTitle title="Messages" sub="Talk to your electricians about your jobs." />
        {error ? <ErrorBox text={error} /> : null}
        <div className="rounded-2xl border border-dashed border-white/[0.12] p-10 text-center">
          <MessageSquare size={22} className="mx-auto text-white/30" />
          <p className="mt-3 text-sm text-white/50">
            No conversations yet. Request an electrician to start one.
          </p>
          <button
            type="button"
            onClick={() => nav("/electrician")}
            className="mx-auto mt-5 flex h-11 items-center justify-center gap-2 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black transition hover:brightness-110"
          >
            Find an electrician
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className={open ? "hidden md:block" : ""}>
        <PageTitle title="Messages" sub="Talk to your electricians about your jobs." />
      </div>
      {error ? (
        <div className="mb-4">
          <ErrorBox text={error} />
        </div>
      ) : null}
      <div
        className={`${card} overflow-hidden md:grid md:h-[calc(100dvh-16rem)] md:grid-rows-[minmax(0,1fr)] md:min-h-[480px] md:grid-cols-[300px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]`}
      >
        <ul
          className={`min-h-0 divide-y divide-white/[0.06] overflow-y-auto md:border-r md:border-white/[0.06] ${open ? "hidden md:block" : ""}`}
        >
          {list.map((j) => (
            <li key={j.id}>
              <ConversationRow
                job={j}
                active={j.id === open?.id}
                onOpen={() => nav(`/messages?job=${encodeURIComponent(j.id)}`)}
              />
            </li>
          ))}
        </ul>
        {open ? (
          <Thread key={open.id} job={open} nav={nav} onRead={read} />
        ) : (
          <div className="hidden place-items-center p-8 text-center md:grid">
            <div>
              <MessageSquare size={22} className="mx-auto text-white/25" />
              <p className="mt-3 text-sm text-white/45">Pick a conversation to read it.</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ConversationRow({ job: j, active, onOpen }: { job: FixJob; active: boolean; onOpen: () => void }) {
  // The open conversation is being read: don't count it as unread.
  const job = active ? { ...j, unread: 0 } : j;
  const name = job.electrician.name;
  return (
    <a
      href={`/messages?job=${encodeURIComponent(job.id)}`}
      onClick={(e) => {
        e.preventDefault();
        onOpen();
      }}
      aria-current={active ? "true" : undefined}
      className={`flex gap-3 px-4 py-3.5 transition ${active ? "bg-zener-gold/[0.08]" : "hover:bg-white/[0.03]"}`}
    >
      <Initials name={name} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={`truncate text-sm ${job.unread ? "font-black" : "font-bold"}`}>{name}</p>
          <span className={`shrink-0 text-[11px] ${job.unread ? "font-semibold text-zener-gold" : "text-white/40"}`}>
            {listTime(when(job))}
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-white/45">{job.category_label || job.category}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <p className={`min-w-0 truncate text-[13px] ${job.unread ? "font-semibold text-white/85" : "text-white/50"}`}>
            {job.last_message || <span className="text-white/35">No messages yet</span>}
          </p>
          {job.unread > 0 ? (
            <span
              className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-zener-gold px-1.5 text-[11px] font-bold text-black"
              aria-label={`${job.unread} unread`}
            >
              {job.unread > 9 ? "9+" : job.unread}
            </span>
          ) : null}
        </div>
        <div className="mt-2">
          <StatusPill job={job} />
        </div>
      </div>
    </a>
  );
}

// A message body, with the hidden-contact placeholder set apart from the text.
function Body({ text }: { text: string }) {
  const parts = text.split(HIDDEN);
  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 ? (
            <span className="inline-block whitespace-nowrap rounded bg-white/[0.08] px-1.5 text-xs italic leading-5 text-white/55">
              contact hidden until the job is paid
            </span>
          ) : null}
        </span>
      ))}
    </p>
  );
}

function Thread({ job, nav, onRead }: { job: FixJob; nav: Nav; onRead: () => void }) {
  const [messages, setMessages] = useState<FixMessage[] | null>(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [jobClosed, setJobClosed] = useState(closed(job));
  const scroller = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const seen = useRef(-1);
  const stick = useRef(true);

  useEffect(() => setJobClosed(closed(job)), [job]);

  const load = useCallback(() => {
    fix
      .messages(job.id)
      .then((r) => {
        setMessages(r.messages);
        // Reading marks the conversation read: refresh the badge and list
        // when there was something new to read.
        const theirs = r.messages.filter((m) => !m.mine).length;
        if (theirs !== seen.current) {
          if (seen.current !== -1 || job.unread > 0) onRead();
          seen.current = theirs;
        }
      })
      .catch((e) => setError(message(e)));
    // job.unread only matters for the first read
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.id, onRead]);

  useEffect(() => {
    load();
    const t = window.setInterval(load, 8000);
    return () => window.clearInterval(t);
  }, [load]);

  // Keep the newest message in view, unless the customer has scrolled up.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  const onScroll = () => {
    const el = scroller.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const grow = () => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  };

  const send = async () => {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError("");
    try {
      const m = await fix.sendMessage(job.id, body);
      stick.current = true;
      setMessages((cur) => [...(cur ?? []), m]);
      setText("");
      if (box.current) box.current.style.height = "";
    } catch (e) {
      if (e instanceof ApiError && e.code === "job_closed") setJobClosed(true);
      setError(message(e));
    } finally {
      setBusy(false);
      box.current?.focus();
    }
  };

  const name = job.electrician.name;

  return (
    <section className="flex h-[calc(100dvh-10.5rem-env(safe-area-inset-bottom))] min-h-0 flex-col md:h-auto">
      <header className="flex items-center gap-3 border-b border-white/[0.06] px-3 py-3 sm:px-4">
        <button
          type="button"
          onClick={() => nav("/messages")}
          aria-label="Back"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/70 hover:bg-white/[0.06] hover:text-white md:hidden"
        >
          <ArrowLeft size={18} />
        </button>
        <Initials name={name} size="h-9 w-9 text-[12px]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{name}</p>
          <div className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-xs text-white/45">{job.category_label || job.category}</span>
            <StatusPill job={job} />
          </div>
        </div>
        <a
          href="/electrician"
          onClick={(e) => {
            e.preventDefault();
            nav("/electrician");
          }}
          className="shrink-0 text-xs font-bold text-zener-gold hover:brightness-110"
        >
          View job
        </a>
      </header>

      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4 sm:px-4">
        {messages === null && !error ? (
          <Spinner />
        ) : messages && !messages.length ? (
          <p className="py-10 text-center text-sm text-white/40">
            No messages yet. Ask {name} anything about the job.
          </p>
        ) : (
          (messages ?? []).map((m) => (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm leading-6 ${
                  m.mine ? "rounded-br-sm bg-zener-gold/20 text-white" : "rounded-bl-sm bg-white/[0.06] text-white/85"
                }`}
              >
                <Body text={m.body} />
                <p className={`mt-0.5 text-[10px] text-white/40 ${m.mine ? "text-right" : ""}`}>{bubbleTime(m.created_at)}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {error ? (
        <div className="px-3 pb-2 sm:px-4">
          <ErrorBox text={error} />
        </div>
      ) : null}

      {jobClosed ? (
        <p className="border-t border-white/[0.06] px-4 py-3.5 text-center text-sm text-white/45">This job is closed</p>
      ) : (
        <div className="border-t border-white/[0.06] p-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={box}
              value={text}
              onChange={(e) => {
                setText(e.target.value.slice(0, 2000));
                grow();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={1}
              aria-label={`Message ${name}`}
              placeholder={`Message ${name}`}
              className={`${inputCls} h-11 min-w-0 flex-1 resize-none py-2.5 text-sm`}
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={busy || !text.trim()}
              className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-zener-gold px-4 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-40"
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
          {unpaid(job) ? (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-white/40">
              <ShieldCheck size={13} className="mt-px shrink-0 text-zener-gold" />
              Phone numbers are hidden until you pay. Paying through Zenerlink keeps your money protected.
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}
