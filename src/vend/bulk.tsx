import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, Copy, Loader2, Plus, RotateCcw, Wallet, X, Zap } from 'lucide-react';
import { account, api, guest, koboToNaira, nairaToKobo } from '../lib/api';
import type { ApiMeter, Disco, GuestOrder } from '../lib/api';
import { DiscoLogo, DiscoPicker, ErrorBox, PageTitle, card, inputCls, message, naira } from './kit';
import type { Nav } from './links';

// Buy for several meters at once (a landlord's flats, the neighbours): pay
// once from the wallet, every meter gets its own order and token. A meter the
// DisCo refuses is refunded on its own; the rest still go through.

const MAX = 20;
const DRAFT = 'zenerlink.bulk';

type Row = {
  key: string;
  provider_code: string;
  meter_type: 'prepaid' | 'postpaid';
  meter_number?: string; // for a meter number
  username?: string; // for a Zenerlink Tag
  name: string; // the DisCo's name for the meter, or the tag's short name
  label: string; // "Flat 2": the buyer's own name, to tell meters apart
  amount: string; // naira, when amounts differ
};

const rowKey = (r: Pick<Row, 'provider_code' | 'meter_number' | 'username'>) =>
  r.username ? `@${r.username}` : `${r.provider_code}/${r.meter_number}`;

const readDraft = (): Row[] => {
  try {
    const v = JSON.parse(sessionStorage.getItem(DRAFT) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export function BulkBuyPage({ nav, walletKobo, refreshWallet }: { nav: Nav; walletKobo: number | null; refreshWallet: () => void }) {
  const [discos, setDiscos] = useState<Disco[]>([]);
  const [saved, setSaved] = useState<ApiMeter[]>([]);
  const [rows, setRows] = useState<Row[]>(readDraft);
  const [same, setSame] = useState(true);
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [result, setResult] = useState<{ rows: Row[]; orders: (GuestOrder | null)[]; failed: (string | null)[] } | null>(null);
  const idem = useRef(crypto.randomUUID());

  useEffect(() => {
    guest.discos().then((r) => setDiscos(r.discos), () => undefined);
    api.meters().then((r) => setSaved(r.meters.filter((m) => m.provider_code !== 'ZIEON')), () => undefined);
    refreshWallet();
  }, [refreshWallet]);
  // Kept for this tab, so a trip to fund the wallet doesn't lose the list.
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify(rows));
    } catch {
      /* private mode */
    }
    idem.current = crypto.randomUUID();
  }, [rows, same, amount]);

  const discoOf = (code: string) => discos.find((d) => d.provider_code === code);
  const amountOf = (r: Row) => Number(same ? amount : r.amount) || 0;
  const minOf = (r: Row) => koboToNaira(discoOf(r.provider_code)?.min_purchase_kobo ?? 50000);
  const maxOf = (r: Row) => koboToNaira(discoOf(r.provider_code)?.max_purchase_kobo ?? 50000000);
  const feeOf = (r: Row) => koboToNaira(discoOf(r.provider_code)?.wallet_fee_kobo ?? 0);
  const bad = rows.filter((r) => amountOf(r) < minOf(r) || amountOf(r) > maxOf(r));
  const electricity = rows.reduce((s, r) => s + amountOf(r), 0);
  const fees = rows.reduce((s, r) => s + feeOf(r), 0);
  const total = electricity + fees;
  const short = walletKobo !== null && rows.length > 0 ? Math.max(0, nairaToKobo(total) - walletKobo) : 0;

  const has = (k: string) => rows.some((r) => r.key === k);
  const toggleSaved = (m: ApiMeter) => {
    const k = rowKey(m);
    if (has(k)) return setRows((rs) => rs.filter((r) => r.key !== k));
    if (rows.length >= MAX) return setError(`You can buy for up to ${MAX} meters at once.`);
    setRows((rs) => [
      ...rs,
      { key: k, provider_code: m.provider_code, meter_type: m.meter_type === 'postpaid' ? 'postpaid' : 'prepaid', meter_number: m.meter_number, name: m.customer_name, label: m.label ?? '', amount: '' },
    ]);
  };
  const update = (k: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === k ? { ...r, ...patch } : r)));

  const pay = async () => {
    setError('');
    if (!rows.length) return setError('Add at least one meter.');
    if (bad.length) return setError(`Check the amount for ${bad[0].label || bad[0].name}: between ${naira(nairaToKobo(minOf(bad[0])))} and ${naira(nairaToKobo(maxOf(bad[0])))}.`);
    if (short > 0) return setError(`Your wallet is ${naira(short)} short. Fund it, then come back: your list is kept.`);
    setPaying(true);
    try {
      const r = await account.bulk(
        {
          items: rows.map((x) =>
            x.username
              ? { to_username: x.username, amount_kobo: nairaToKobo(amountOf(x)) }
              : { provider_code: x.provider_code, meter_number: x.meter_number, meter_type: x.meter_type, amount_kobo: nairaToKobo(amountOf(x)) },
          ),
        },
        idem.current,
      );
      const orders: (GuestOrder | null)[] = rows.map(() => null);
      const failed: (string | null)[] = rows.map(() => null);
      for (const o of r.orders) orders[r.index[o.id]] = o;
      for (const f of r.failed) failed[f.index] = f.message;
      setResult({ rows, orders, failed });
      setRows([]);
      refreshWallet();
    } catch (e) {
      setError(message(e));
    } finally {
      setPaying(false);
    }
  };

  if (result) return <BulkResults {...result} nav={nav} refreshWallet={refreshWallet} onAgain={() => setResult(null)} />;

  return (
    <>
      <PageTitle title="Buy for several meters" sub="Pay once from your wallet. Every meter gets its own token." />
      <div className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className={`${card} p-5 sm:p-6`}>
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-bold">Meters</h2>
              <span className="text-xs text-white/40">
                {rows.length} of {MAX}
              </span>
            </div>
            {saved.length ? (
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold text-white/50">Your saved meters</p>
                <div className="flex flex-wrap gap-2">
                  {saved.map((m) => {
                    const on = has(rowKey(m));
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleSaved(m)}
                        className={`flex items-center gap-2 rounded-lg border py-1.5 pl-1.5 pr-3 text-left text-xs transition ${
                          on ? 'border-zener-gold/60 bg-zener-gold/10' : 'border-white/[0.08] hover:border-white/20'
                        }`}
                      >
                        <span className={`grid h-5 w-5 place-items-center rounded-md border ${on ? 'border-zener-gold bg-zener-gold text-black' : 'border-white/20'}`}>
                          {on ? <Check size={12} strokeWidth={3} /> : null}
                        </span>
                        <span className={`max-w-[140px] truncate font-semibold ${on ? 'text-zener-gold' : 'text-white/75'}`}>{m.label || m.customer_name}</span>
                        <span className="font-mono text-[11px] text-white/35">{m.meter_number.slice(-4)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {rows.length ? (
              <ul className="mt-5 divide-y divide-white/[0.06] border-y border-white/[0.06]">
                {rows.map((r, i) => {
                  const low = amountOf(r) > 0 && (amountOf(r) < minOf(r) || amountOf(r) > maxOf(r));
                  return (
                    <li key={r.key} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                      <span className="w-5 text-right font-mono text-xs text-white/30">{i + 1}</span>
                      <DiscoLogo disco={{ provider_code: r.provider_code, logo_url: discoOf(r.provider_code)?.logo_url ?? '' } as Disco} />
                      <div className="min-w-0 flex-1">
                        <input
                          value={r.label}
                          onChange={(e) => update(r.key, { label: e.target.value.slice(0, 30) })}
                          placeholder={r.name || 'Name this meter'}
                          aria-label="Name for this meter"
                          className="w-full bg-transparent text-sm font-semibold text-white outline-none placeholder:text-white/75 focus:placeholder:text-white/30"
                        />
                        <p className="truncate text-xs text-white/40">
                          {r.username ? `@${r.username}${r.label ? ` · ${r.name}` : ' · Zenerlink Tag'}` : `${r.meter_number} · ${r.label ? r.name : r.meter_type}`}
                        </p>
                      </div>
                      {!same ? (
                        <div className="relative w-28">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-white/35">₦</span>
                          <input
                            value={r.amount}
                            onChange={(e) => update(r.key, { amount: e.target.value.replace(/\D/g, '').slice(0, 7) })}
                            inputMode="numeric"
                            placeholder={String(minOf(r))}
                            aria-label="Amount"
                            className={`h-10 w-full rounded-lg border bg-white/[0.03] pl-7 pr-2 text-sm outline-none focus:border-zener-gold/70 ${low ? 'border-zener-danger/60' : 'border-white/[0.09]'}`}
                          />
                        </div>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                        aria-label="Remove"
                        className="rounded-lg p-1.5 text-white/35 hover:bg-white/[0.06] hover:text-white"
                      >
                        <X size={16} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-5 rounded-xl border border-dashed border-white/[0.1] px-4 py-6 text-center text-sm text-white/40">
                Tick your saved meters, or add a meter number or @tag below.
              </p>
            )}
            {rows.length ? <p className="mt-2 text-xs text-white/35">Tip: name each meter (Flat 1, Shop…) so you know whose token is whose.</p> : null}

            {rows.length < MAX ? (
              <AddRow
                discos={discos}
                taken={has}
                onAdd={(r) => {
                  setError('');
                  setRows((rs) => [...rs, r]);
                }}
              />
            ) : null}
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-base font-bold">Amount</h2>
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/[0.09] bg-white/[0.03] p-1">
              {([
                [true, 'Same for every meter'],
                [false, 'Different amounts'],
              ] as const).map(([v, label]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSame(v)}
                  className={`h-10 rounded-lg text-sm font-semibold transition ${same === v ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white/75'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {same ? (
              <div className="mt-4">
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35">₦</span>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 7))}
                    inputMode="numeric"
                    placeholder="0"
                    aria-label="Amount for each meter"
                    className={`${inputCls} pl-9 text-lg font-semibold`}
                  />
                </div>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {[1000, 2000, 5000, 10000].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAmount(String(v))}
                      className={`h-10 rounded-lg border text-sm font-semibold ${amount === String(v) ? 'border-zener-gold/60 text-zener-gold' : 'border-white/[0.08] text-white/60 hover:border-white/20'}`}
                    >
                      ₦{v.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-white/45">Type an amount next to each meter above.</p>
            )}
          </section>
        </div>

        <aside className={`${card} self-start p-5 sm:p-6 lg:sticky lg:top-6`}>
          <h2 className="text-base font-bold">Summary</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-white/50">Meters</dt>
              <dd className="font-semibold">{rows.length}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-white/50">Electricity</dt>
              <dd className="font-semibold">{naira(nairaToKobo(electricity))}</dd>
            </div>
            {fees ? (
              <div className="flex justify-between">
                <dt className="text-white/50">Fees</dt>
                <dd className="font-semibold">{naira(nairaToKobo(fees))}</dd>
              </div>
            ) : null}
            <div className="flex justify-between border-t border-white/[0.07] pt-2.5 text-base">
              <dt className="font-bold">Total</dt>
              <dd className="font-bold text-zener-gold">{naira(nairaToKobo(total))}</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-sm">
            <span className="flex items-center gap-2 text-white/55">
              <Wallet size={15} /> Wallet
            </span>
            <span className="font-semibold">{walletKobo === null ? '…' : naira(walletKobo)}</span>
          </div>
          {short > 0 ? (
            <button
              type="button"
              onClick={() => nav('/wallet')}
              className="mt-2 w-full rounded-xl border border-zener-gold/40 px-3 py-2.5 text-left text-sm text-zener-gold hover:bg-zener-gold/10"
            >
              {naira(short)} short. <span className="font-semibold underline underline-offset-4">Fund wallet</span>, then come back.
            </button>
          ) : null}
          {error ? (
            <div className="mt-4">
              <ErrorBox text={error} />
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => void pay()}
            disabled={paying || !rows.length || !electricity || short > 0}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zener-gold text-sm font-bold text-black hover:brightness-110 disabled:opacity-40"
          >
            {paying ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
            {paying ? 'Checking meters…' : rows.length ? `Pay ${naira(nairaToKobo(total))} for ${rows.length} meter${rows.length === 1 ? '' : 's'}` : 'Pay'}
          </button>
          <p className="mt-3 text-xs leading-5 text-white/35">
            Each meter is bought on its own. If a DisCo refuses one, that amount comes straight back to your wallet.
          </p>
        </aside>
      </div>
    </>
  );
}

// Add a meter number or @tag to the list, checked with the DisCo first.
function AddRow({ discos, taken, onAdd }: { discos: Disco[]; taken: (k: string) => boolean; onAdd: (r: Row) => void }) {
  const [provider, setProvider] = useState('');
  const [type, setType] = useState<'prepaid' | 'postpaid'>('prepaid');
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const isTag = value.startsWith('@');
  useEffect(() => {
    if (!provider && discos.length) setProvider(discos.find((d) => d.provider_code === 'AEDC')?.provider_code ?? discos[0].provider_code);
  }, [discos, provider]);

  const add = async () => {
    setError('');
    const tag = value.replace(/^@/, '');
    if (isTag ? tag.length < 3 : value.length < 11) return setError(isTag ? 'Type the full Zenerlink Tag.' : 'Meter numbers are 11 digits or more.');
    const k = isTag ? `@${tag}` : `${provider}/${value}`;
    if (taken(k)) return setError('That meter is already on the list.');
    setBusy(true);
    try {
      if (isTag) {
        const u = await account.username(tag);
        onAdd({ key: k, provider_code: u.provider_code, meter_type: u.meter_type, username: u.username, name: u.name, label: '', amount: '' });
      } else {
        const m = await guest.verify(provider, value, type);
        if (!m.verified) throw new Error(m.message || 'The DisCo could not find this meter.');
        onAdd({ key: k, provider_code: provider, meter_type: type, meter_number: value, name: m.customer_name, label: '', amount: '' });
      }
      setValue('');
    } catch (e) {
      setError(e instanceof Error && !('code' in e) ? e.message : message(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5 rounded-xl bg-white/[0.025] p-4">
      <p className="mb-3 text-xs font-semibold text-white/50">Add a meter</p>
      {!isTag ? (
        <div className="mb-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <DiscoPicker discos={discos} value={provider} onChange={setProvider} />
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.09] bg-white/[0.03] p-1">
            {(['prepaid', 'postpaid'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`h-10 rounded-lg px-3 text-sm font-semibold capitalize ${type === t ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white/75'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void add();
        }}
        className="flex gap-2"
      >
        <input
          value={value}
          onChange={(e) => {
            const v = e.target.value.trim();
            setValue(v.startsWith('@') || /[a-z_]/i.test(v) ? '@' + v.replace(/[^a-z0-9_]/gi, '').toLowerCase().slice(0, 20) : v.replace(/\D/g, '').slice(0, 20));
          }}
          autoCapitalize="none"
          spellCheck={false}
          placeholder="Meter number or @tag"
          className={`${inputCls} min-w-0 flex-1 tracking-wide`}
        />
        <button
          type="submit"
          disabled={busy || !value}
          className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-white/[0.08] px-4 text-sm font-bold hover:bg-white/[0.13] disabled:opacity-40"
        >
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} strokeWidth={2.5} />} Add
        </button>
      </form>
      {error ? <p className="mt-2 text-xs text-zener-danger">{error}</p> : null}
    </div>
  );
}

// After paying: each meter's order, filled in as its token arrives.
function BulkResults({
  rows,
  orders: first,
  failed,
  nav,
  refreshWallet,
  onAgain,
}: {
  rows: Row[];
  orders: (GuestOrder | null)[];
  failed: (string | null)[];
  nav: Nav;
  refreshWallet: () => void;
  onAgain: () => void;
}) {
  const [orders, setOrders] = useState(first);
  const pending = orders.filter((o) => o && (o.status === 'vending' || o.status === 'payment_pending')).length;
  useEffect(() => {
    if (!pending) {
      refreshWallet();
      return;
    }
    const t = window.setTimeout(async () => {
      const next = await Promise.all(orders.map((o) => (o && (o.status === 'vending' || o.status === 'payment_pending') ? account.get(o.id).catch(() => o) : o)));
      setOrders(next);
    }, 3000);
    return () => window.clearTimeout(t);
  }, [orders, pending, refreshWallet]);

  const done = orders.filter((o) => o && (o.status === 'vended' || o.status === 'delivered')).length;
  const refunded = useMemo(() => orders.filter((o) => o && /fail|refund/.test(o.status) && o.status !== 'needs_review').length, [orders]);

  return (
    <>
      <PageTitle
        title={pending ? 'Buying your tokens…' : 'All done'}
        sub={`${done} of ${rows.length} token${rows.length === 1 ? '' : 's'} ready${refunded ? ` · ${refunded} refunded to your wallet` : ''}${
          failed.some(Boolean) ? ` · ${failed.filter(Boolean).length} not bought` : ''
        }`}
      />
      <div className="max-w-3xl space-y-3">
        {rows.map((r, i) => (
          <ResultRow key={r.key} row={r} order={orders[i]} failed={failed[i]} nav={nav} />
        ))}
        {pending ? <p className="pt-1 text-xs text-white/40">You can leave this page. Tokens keep coming, and each one is emailed to you and saved in Transactions.</p> : null}
        <div className="flex flex-wrap gap-2 pt-3">
          <button type="button" onClick={onAgain} className="flex h-11 items-center gap-2 rounded-xl bg-zener-gold px-5 text-sm font-bold text-black hover:brightness-110">
            <RotateCcw size={15} /> Buy for more meters
          </button>
          <button type="button" onClick={() => nav('/transactions')} className="flex h-11 items-center rounded-xl bg-white/[0.07] px-5 text-sm font-bold hover:bg-white/[0.12]">
            Transactions
          </button>
        </div>
      </div>
    </>
  );
}

function ResultRow({ row, order, failed, nav }: { row: Row; order: GuestOrder | null; failed: string | null; nav: Nav }) {
  const [copied, setCopied] = useState(false);
  const status = order?.status ?? '';
  const ok = status === 'vended' || status === 'delivered';
  const waiting = status === 'vending' || status === 'payment_pending';
  return (
    <div className={`${card} flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5`}>
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
          ok ? 'bg-zener-success/15 text-zener-success' : waiting ? 'bg-white/[0.06] text-white/50' : 'bg-zener-danger/15 text-zener-danger'
        }`}
      >
        {ok ? <Check size={16} strokeWidth={2.5} /> : waiting ? <Loader2 size={16} className="animate-spin" /> : <AlertCircle size={16} />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{row.label || row.name}</p>
        <p className="truncate text-xs text-white/40">
          {row.username ? `@${row.username}` : row.meter_number}
          {order ? ` · ${naira(order.amount_kobo)}` : ''}
        </p>
      </div>
      <div className="text-right text-sm">
        {ok && order?.token ? (
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(order.token!);
              setCopied(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-white/[0.05] px-3 py-1.5 font-mono font-semibold tracking-wider text-zener-gold hover:bg-white/[0.09]"
            title="Copy token"
          >
            {order.token} {copied ? <Check size={14} className="text-zener-success" /> : <Copy size={14} className="text-white/40" />}
          </button>
        ) : ok ? (
          <button type="button" onClick={() => nav(`/order/${order!.id}`)} className="text-xs font-semibold text-zener-success">
            Delivered · view
          </button>
        ) : waiting ? (
          <span className="text-xs text-white/45">Waiting for the DisCo…</span>
        ) : status === 'needs_review' ? (
          <button type="button" onClick={() => nav(`/order/${order!.id}`)} className="text-xs font-semibold text-white/60">
            Being checked · view
          </button>
        ) : failed ? (
          <span className="block max-w-[260px] text-xs text-zener-danger">Not bought: {failed}</span>
        ) : (
          <button type="button" onClick={() => nav(`/order/${order!.id}`)} className="text-xs font-semibold text-zener-danger">
            Refunded to wallet · view
          </button>
        )}
      </div>
    </div>
  );
}
