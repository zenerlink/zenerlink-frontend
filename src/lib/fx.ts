import { useEffect, useState } from 'react';

// Prices for Nigerians abroad: "≈ $13.40" next to naira. Display only; the
// card is always charged in naira and the buyer's bank converts.

export type FxCurrency = 'USD' | 'GBP' | 'CAD' | 'EUR';
type Rates = { rates: Record<FxCurrency, number>; updated_at: string };

const SYMBOL: Record<FxCurrency, string> = { USD: '$', GBP: '£', CAD: 'CA$', EUR: '€' };

const CANADA = /^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton|Montreal|Calgary|Whitehorse|Yellowknife|Iqaluit)$/;

// localCurrency is the buyer's currency from their time zone, or null in
// Nigeria (and anywhere we can't tell).
export function localCurrency(): FxCurrency | null {
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    return null;
  }
  if (!tz || tz === 'Africa/Lagos') return null;
  if (CANADA.test(tz)) return 'CAD';
  if (tz === 'Europe/London' || tz === 'Europe/Belfast') return 'GBP';
  if (tz.startsWith('Europe/')) return 'EUR';
  if (tz.startsWith('America/') || tz.startsWith('US/') || tz === 'Pacific/Honolulu') return 'USD';
  return null;
}

let cached: Promise<Rates | null> | null = null;
function loadRates(base: string): Promise<Rates | null> {
  cached ??= fetch(`${base}/v1/public/fx`)
    .then((r) => (r.ok ? (r.json() as Promise<Rates>) : null))
    .catch(() => null);
  return cached;
}

// useFx gives a formatter for naira in the buyer's currency, or null when
// they are in Nigeria or rates are unavailable. force shows dollars even in
// Nigeria (e.g. when paying with a foreign card).
export function useFx(apiBase: string, force = false): ((naira: number) => string) | null {
  const cur = localCurrency() ?? (force ? 'USD' : null);
  const [rates, setRates] = useState<Rates | null>(null);
  useEffect(() => {
    if (!cur) return;
    let live = true;
    void loadRates(apiBase).then((r) => live && setRates(r));
    return () => {
      live = false;
    };
  }, [cur, apiBase]);
  if (!cur || !rates?.rates?.[cur]) return null;
  const rate = rates.rates[cur];
  return (naira: number) => `≈ ${SYMBOL[cur]}${(naira * rate).toFixed(2)}`;
}
