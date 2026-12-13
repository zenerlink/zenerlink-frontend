import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Check,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import { ApiError, electricianLogoUrl, fix } from "../lib/api";
import type { Electrician, FixJob, FixStatus } from "../lib/api";
import { NIGERIAN_STATES } from "../seo/business";
import { askConfirm } from "./confirm";
import {
  ErrorBox,
  Field,
  PageTitle,
  Pill,
  Spinner,
  card,
  inputCls,
  message,
  naira,
  shortDate,
} from "./kit";
import type { Nav } from "./links";

// Zenerlink Fix: book a verified electrician, pay the quote from the wallet,
// and the money is only released when the customer hands over the code.

type Props = { nav: Nav; walletKobo: number | null; refreshWallet: () => void };

const SERVICES: Record<string, string> = {
  meter_install: "Meter installation",
  meter_repair: "Meter faults and repairs",
  wiring: "House wiring",
  solar: "Solar and inverters",
};

export const STATUS: Record<FixStatus, [string, "gold" | "success" | "muted"]> = {
  requested: ["Waiting for a quote", "muted"],
  quoted: ["Quote ready", "gold"],
  paid: ["Paid · electrician on the way", "gold"],
  done: ["Done · check the work", "gold"],
  released: ["Complete", "success"],
  declined: ["Declined", "muted"],
  cancelled: ["Cancelled", "muted"],
  refunded: ["Refunded", "muted"],
  disputed: ["Under review", "gold"],
};

const primaryBtn =
  "flex h-11 items-center justify-center gap-2 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-40";
const outlineBtn =
  "flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.1] px-5 text-sm font-bold text-white/70 transition hover:border-white/25 hover:text-white disabled:opacity-40";

export function FixPage({ nav, walletKobo, refreshWallet }: Props) {
  const [jobs, setJobs] = useState<FixJob[] | null>(null);
  const [state, setState] = useState("");
  const [pros, setPros] = useState<Electrician[] | null>(null);
  const [categories, setCategories] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Electrician | null>(null);
  const [notice, setNotice] = useState("");

  const loadJobs = useCallback(() => {
    fix
      .jobs()
      .then((r) => setJobs(r.jobs))
      .catch((e) => setError(message(e)));
  }, []);
  useEffect(loadJobs, [loadJobs]);

  useEffect(() => {
    setPros(null);
    fix
      .electricians(state)
      .then((r) => {
        setPros(r.electricians);
        setCategories(r.categories);
      })
      .catch((e) => {
        setPros([]);
        setError(message(e));
      });
  }, [state]);

  const refresh = () => {
    loadJobs();
    refreshWallet();
  };

  if (jobs === null && !error) return <Spinner />;

  return (
    <>
      <PageTitle
        title="Find an electrician"
        sub="Book a verified electrician for sockets, wiring, meters or solar. You pay through Zenerlink and the money is only released when the job is done."
      />
      <div className="space-y-8">
        {error ? <ErrorBox text={error} /> : null}

        {notice ? (
          <p className="flex items-center gap-2 rounded-xl border border-zener-success/30 bg-zener-success/[0.06] px-4 py-3 text-sm text-zener-success">
            <Check size={16} className="shrink-0" /> {notice}
          </p>
        ) : null}

        {jobs && jobs.length ? (
          <section>
            <h2 className="mb-3 text-base font-bold">Your jobs</h2>
            <div className="space-y-3">
              {jobs.map((j) => (
                <JobCard
                  key={j.id}
                  job={j}
                  nav={nav}
                  walletKobo={walletKobo}
                  onChange={refresh}
                />
              ))}
            </div>
          </section>
        ) : null}

        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">Electricians near you</h2>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              aria-label="State"
              className="h-10 w-full rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 text-sm text-white outline-none focus:border-zener-gold/70 sm:w-52"
            >
              <option value="" className="bg-zener-surface">
                All states
              </option>
              {NIGERIAN_STATES.map((s) => (
                <option key={s} value={s} className="bg-zener-surface">
                  {s}
                </option>
              ))}
            </select>
          </div>
          {pros === null ? (
            <Spinner />
          ) : pros.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {pros.map((p) => (
                <ProCard
                  key={p.user_id}
                  pro={p}
                  onRequest={() => setBooking(p)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/[0.12] p-8 text-center">
              <Wrench size={22} className="mx-auto text-white/30" />
              <p className="mt-3 text-sm text-white/50">
                No electricians in this area yet. We're adding more soon.
              </p>
            </div>
          )}
        </section>

        <section className={`${card} p-5`}>
          <h2 className="text-base font-bold">How it works</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-white/55">
            <li className="flex gap-2.5">
              <Wrench size={16} className="mt-0.5 shrink-0 text-zener-gold" />{" "}
              Tell the electrician what needs doing. They send you a quote here.
            </li>
            <li className="flex gap-2.5">
              <Wallet size={16} className="mt-0.5 shrink-0 text-zener-gold" />{" "}
              Pay the quote from your wallet. We hold the money until the job is
              done.
            </li>
            <li className="flex gap-2.5">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-zener-gold"
              />{" "}
              Give them your 4-digit code only when you're happy with the work.
              That releases the payment.
            </li>
          </ul>
        </section>
      </div>

      {booking ? (
        <RequestDialog
          pro={booking}
          categories={categories}
          onClose={() => setBooking(null)}
          onBooked={() => {
            setNotice(
              `Request sent to ${booking.business_name}. Their quote will show here.`,
            );
            setBooking(null);
            loadJobs();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      ) : null}
    </>
  );
}

// The electrician's face on the card: their shop logo, or their initials.
function Avatar({ pro }: { pro: Electrician }) {
  const [broken, setBroken] = useState(false);
  const src = electricianLogoUrl(pro);
  const initials = pro.business_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return src && !broken ? (
    <img
      src={src}
      alt=""
      onError={() => setBroken(true)}
      className="h-12 w-12 shrink-0 rounded-full border border-white/[0.1] bg-white object-contain p-1"
    />
  ) : (
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-zener-gold/15 text-[15px] font-bold text-zener-gold">
      {initials}
    </span>
  );
}

// Five stars filled to the average, with the count; "No reviews yet" before any.
function Stars({ rating, count }: { rating: number | null; count: number }) {
  const value = rating !== null && count > 0 ? rating : 0;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="relative inline-flex"
        aria-label={count ? `${value.toFixed(1)} out of 5` : "No reviews yet"}
      >
        <span className="flex text-white/20">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={14} className="fill-current" />
          ))}
        </span>
        <span
          className="absolute inset-0 flex overflow-hidden text-zener-gold"
          style={{ width: `${(value / 5) * 100}%` }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={14} className="shrink-0 fill-current" />
          ))}
        </span>
      </span>
      {count ? (
        <span className="text-sm font-semibold text-white">
          {value.toFixed(1)}{" "}
          <span className="font-normal text-white/45">
            ({count === 1 ? "1 review" : `${count} reviews`})
          </span>
        </span>
      ) : (
        <span className="text-sm text-white/45">No reviews yet</span>
      )}
    </span>
  );
}

function ProCard({
  pro,
  onRequest,
}: {
  pro: Electrician;
  onRequest: () => void;
}) {
  return (
    <div className={`${card} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar pro={pro} />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold">
              {pro.business_name}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-white/45">
              <MapPin size={12} className="shrink-0" />{" "}
              {[pro.area, pro.state].filter(Boolean).join(", ")}
            </p>
            <div className="mt-1.5">
              <Stars rating={pro.rating} count={pro.ratings} />
            </div>
          </div>
        </div>
        {pro.verified ? (
          <Pill tone="success">
            <BadgeCheck size={12} className="mr-1" /> Verified
          </Pill>
        ) : null}
      </div>
      {pro.services.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pro.services.map((s) => (
            <span
              key={s}
              className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-medium text-white/65"
            >
              {SERVICES[s] ?? s}
            </span>
          ))}
        </div>
      ) : null}
      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <p className="text-sm text-white/55">
          {pro.jobs === 0 ? (
            <span className="font-semibold text-white/70">
              New on Zenerlink
            </span>
          ) : (
            <span>
              <span className="font-semibold text-white">{pro.jobs}</span>{" "}
              {pro.jobs === 1 ? "job done" : "jobs done"} on Zenerlink
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={onRequest}
          className="h-9 shrink-0 rounded-lg bg-zener-gold px-4 text-sm font-bold text-black hover:brightness-110"
        >
          Request
        </button>
      </div>
    </div>
  );
}

function RequestDialog({
  pro,
  categories,
  onClose,
  onBooked,
}: {
  pro: Electrician;
  categories: Record<string, string>;
  onClose: () => void;
  onBooked: () => void;
}) {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready =
    !!category &&
    description.trim().length >= 10 &&
    address.trim().length >= 5 &&
    !busy;

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError("");
    try {
      await fix.book({
        electrician_id: pro.user_id,
        category,
        description: description.trim(),
        address: address.trim(),
      });
      onBooked();
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end bg-black/70 backdrop-blur-sm sm:place-items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fix-request-title"
        className="max-h-[92vh] w-full overflow-auto rounded-t-2xl border border-white/[0.1] bg-[rgb(var(--zener-surface))] p-6 shadow-2xl sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="fix-request-title" className="text-lg font-bold">
              Request {pro.business_name}
            </h2>
            <p className="mt-1 text-sm text-white/45">
              They'll send you a quote. You don't pay anything yet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white/40 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        <form onSubmit={(e) => void submit(e)} className="mt-5 space-y-4">
          <Field label="What needs doing?">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              <option value="" className="bg-zener-surface">
                Choose one
              </option>
              {Object.entries(categories).map(([k, l]) => (
                <option key={k} value={k} className="bg-zener-surface">
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Describe the job" hint={`${description.length}/1000`}>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 1000))}
              rows={4}
              placeholder="e.g. Two sockets in the kitchen stopped working and the breaker keeps tripping."
              className={`${inputCls} h-auto py-3 text-sm`}
            />
          </Field>
          <Field label="Address">
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value.slice(0, 300))}
              placeholder="Jahi, 12 Ahmadu Bello Way"
              className={inputCls}
            />
          </Field>
          <p className="-mt-2 text-xs text-white/35">
            Start with the area, then the street and house number.
          </p>
          {error ? <ErrorBox text={error} /> : null}
          <button
            type="submit"
            disabled={!ready}
            className={`${primaryBtn} h-12 w-full`}
          >
            {busy ? <Loader2 size={17} className="animate-spin" /> : null} Send
            request
          </button>
        </form>
      </div>
    </div>
  );
}

function JobCard({
  job,
  nav,
  walletKobo,
  onChange,
}: {
  job: FixJob;
  nav: Nav;
  walletKobo: number | null;
  onChange: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [short, setShort] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [label, tone] = STATUS[job.status] ?? [job.status, "muted"];

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError("");
    setShort(false);
    try {
      await fn();
      setReporting(false);
      onChange();
    } catch (err) {
      if (err instanceof ApiError && err.code === "insufficient_funds")
        setShort(true);
      else setError(message(err));
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    if (
      await askConfirm({
        title: `Pay ${naira(job.quote_kobo)} from your wallet?`,
        message: `We hold the money until you give ${job.electrician.name} your completion code.`,
        confirmLabel: "Pay now",
        cancelLabel: "Not yet",
      })
    )
      void run(() => fix.pay(job.id));
  };
  const cancel = async () => {
    if (
      await askConfirm({
        title: "Cancel this request?",
        message: `${job.electrician.name} will be told you no longer need them.`,
        confirmLabel: "Cancel request",
        cancelLabel: "Keep it",
        danger: true,
      })
    )
      void run(() => fix.cancel(job.id));
  };

  const phone = job.electrician.phone;
  const canMessage = job.status !== "cancelled" && job.status !== "declined";
  const messageBtn = canMessage ? (
    <a
      href={`/messages?job=${encodeURIComponent(job.id)}`}
      onClick={(e) => {
        e.preventDefault();
        nav(`/messages?job=${encodeURIComponent(job.id)}`);
      }}
      className={`${outlineBtn} flex-1 sm:flex-none`}
    >
      <MessageSquare size={15} /> Message
      {job.unread > 0 ? (
        <span className="grid h-5 min-w-5 place-items-center rounded-full bg-zener-gold px-1.5 text-[11px] font-bold text-black">
          {job.unread > 9 ? "9+" : job.unread}
        </span>
      ) : null}
    </a>
  ) : null;
  const walletShort =
    walletKobo !== null &&
    job.status === "quoted" &&
    walletKobo < job.quote_kobo;

  return (
    <article className={`${card} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <p className="text-[15px] font-bold">
            {job.category_label || job.category}
          </p>
          <p className="mt-0.5 text-xs text-white/45">
            {job.electrician.name} · {shortDate(job.created_at)}
          </p>
        </div>
        <Pill tone={tone}>{label}</Pill>
      </div>
      {job.description ? (
        <p className="mt-3 line-clamp-2 text-sm text-white/55">
          {job.description}
        </p>
      ) : null}

      {job.status === "quoted" ? (
        <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
          <p className="text-xs font-semibold text-white/45">Quote</p>
          <p className="mt-1 text-2xl font-black tracking-tight">
            {naira(job.quote_kobo)}
          </p>
          {job.quote_note ? (
            <p className="mt-1 text-sm text-white/55">{job.quote_note}</p>
          ) : null}
          {walletShort && !short ? (
            <p className="mt-2 text-xs text-white/45">
              Your wallet has {naira(walletKobo ?? 0)}.
            </p>
          ) : null}
          <p className="mt-2 text-xs text-white/45">
            Questions? Message them before you pay.
          </p>
        </div>
      ) : null}

      {job.status === "paid" || job.status === "done" ? (
        <div className="mt-4 space-y-3">
          {job.code ? (
            <div className="rounded-xl border border-zener-gold/30 bg-zener-gold/[0.06] p-4 text-center">
              <p className="text-xs font-semibold text-white/50">
                Completion code
              </p>
              <p className="mt-1 font-mono text-4xl font-bold tracking-[0.35em] text-zener-gold [padding-left:0.35em]">
                {job.code}
              </p>
              <p className="mt-2 text-sm text-white/60">
                Give this code to the electrician only when you're happy with
                the work.
              </p>
            </div>
          ) : null}
          {job.status === "done" && job.release_at ? (
            <p className="text-sm text-white/55">
              The payment will be released automatically on{" "}
              {shortDate(job.release_at)} unless you report a problem.
            </p>
          ) : null}
          {phone ? (
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2 text-sm font-semibold text-zener-gold hover:underline"
            >
              <Phone size={15} /> Call {job.electrician.name} · {phone}
            </a>
          ) : null}
        </div>
      ) : null}

      {job.status === "disputed" ? (
        <p className="mt-4 text-sm text-white/55">
          We're looking into it. We'll be in touch, and the money stays held
          until it's sorted.
        </p>
      ) : null}

      {job.status === "released" && job.rating === null ? (
        <div className="mt-4 rounded-xl border border-white/[0.08] p-4">
          <p className="text-sm font-bold">
            How did {job.electrician.name} do?
          </p>
          <div className="mt-2 flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                aria-label={`${s} star${s > 1 ? "s" : ""}`}
                onClick={() => setRating(s)}
                className="p-1"
              >
                <Star
                  size={26}
                  className={
                    s <= rating
                      ? "fill-zener-gold text-zener-gold"
                      : "text-white/20 hover:text-white/40"
                  }
                />
              </button>
            ))}
          </div>
          {rating ? (
            <div className="mt-3 space-y-3">
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value.slice(0, 1000))}
                rows={2}
                placeholder="Anything to add? (optional)"
                className={`${inputCls} h-auto py-3 text-sm`}
              />
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void run(() => fix.review(job.id, rating, review.trim()))
                }
                className={primaryBtn}
              >
                {busy ? <Loader2 size={16} className="animate-spin" /> : null}{" "}
                Submit
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      {job.status === "released" && job.rating !== null ? (
        <p className="mt-3 flex items-center gap-0.5 text-sm text-white/55">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              size={14}
              className={
                s <= job.rating!
                  ? "fill-zener-gold text-zener-gold"
                  : "text-white/20"
              }
            />
          ))}
          <span className="ml-2">{job.review || "Thanks for rating."}</span>
        </p>
      ) : null}

      {job.resolution_note ? (
        <p className="mt-3 rounded-lg bg-white/[0.04] px-3.5 py-2.5 text-sm text-white/65">
          <span className="font-semibold text-white">Our note: </span>
          {job.resolution_note}
        </p>
      ) : null}

      {short ? (
        <button
          type="button"
          onClick={() => nav("/wallet")}
          className="mt-4 w-full rounded-xl border border-zener-gold/40 px-3.5 py-3 text-left text-sm text-zener-gold hover:bg-zener-gold/10"
        >
          Your wallet doesn't have enough for this quote
          {walletKobo !== null ? ` (${naira(walletKobo)})` : ""}.{" "}
          <span className="font-semibold underline underline-offset-4">
            Fund wallet
          </span>
          , then come back to pay.
        </button>
      ) : null}
      {error ? (
        <div className="mt-4">
          <ErrorBox text={error} />
        </div>
      ) : null}

      {reporting ? (
        <div className="mt-4 space-y-3">
          <textarea
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value.slice(0, 1000))}
            rows={3}
            placeholder="What's wrong? e.g. The socket still doesn't work."
            className={`${inputCls} h-auto py-3 text-sm`}
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busy || reason.trim().length < 5}
              onClick={() => void run(() => fix.dispute(job.id, reason.trim()))}
              className={primaryBtn}
            >
              {busy ? <Loader2 size={16} className="animate-spin" /> : null}{" "}
              Send
            </button>
            <button
              type="button"
              onClick={() => setReporting(false)}
              className={outlineBtn}
            >
              Back
            </button>
          </div>
        </div>
      ) : job.status === "quoted" ||
        job.status === "requested" ||
        job.status === "paid" ||
        job.status === "done" ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {job.status === "quoted" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void pay()}
              className={`${primaryBtn} w-full sm:w-auto`}
            >
              {busy ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Wallet size={16} />
              )}{" "}
              Pay {naira(job.quote_kobo)} from wallet
            </button>
          ) : null}
          {messageBtn}
          {job.status === "quoted" || job.status === "requested" ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void cancel()}
              className={`${outlineBtn} flex-1 sm:flex-none`}
            >
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setReporting(true)}
              className={`${outlineBtn} flex-1 sm:flex-none`}
            >
              <AlertTriangle size={15} /> Report a problem
            </button>
          )}
        </div>
      ) : messageBtn ? (
        <div className="mt-4 flex flex-wrap gap-2">{messageBtn}</div>
      ) : null}
    </article>
  );
}
