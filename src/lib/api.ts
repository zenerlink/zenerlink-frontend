// Typed client for the Zieon platform API (/v1).
// Tenant: VITE_TENANT, or ?tenant=<slug> in the URL (white-label hosts).
// Tokens live in memory; the refresh token is kept in localStorage so a
// reload stays signed in. Embedded (partner SSO) sessions never persist.

import { signupSource } from './attribution';

const params = new URLSearchParams(window.location.search);


// The production API. api.zenerlink.ng serves the same server; switch to it
// once its DNS has reached every network (created 2 Dec 2026).
const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'https://zieon-api.198.199.65.142.sslip.io';
export const apiBase = API_URL;

export const TENANT = params.get('tenant') ?? (import.meta.env.VITE_TENANT as string | undefined) ?? 'zenerlink';
export const EMBEDDED = params.get('embed') === '1';

const REFRESH_KEY = `zieon.refresh.${TENANT}`;

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}

export type Theme = Partial<Record<'primary' | 'secondary' | 'background' | 'surface' | 'panel' | 'border' | 'success' | 'danger' | 'text' | 'text_muted', string>>;

export type Branding = {
  tenant: string;
  display_name: string;
  logo_url: string;
  logo_dark_url: string;
  theme: Theme;
  font_family: string;
  support_email: string;
  support_phone: string;
  support_url: string;
  currency: string;
  locale: string;
  features: Record<string, boolean>;
  sandbox: boolean;
};

export type User = {
  id: string;
  email: string;
  phone: string;
  name: string;
  role: string;
  avatar?: string;
  // Confirmed with a code sent there; both make a verified user.
  email_verified?: boolean;
  phone_verified?: boolean;
  // Others can buy for this customer by @username, at this saved meter
  username?: string;
  username_meter_id?: string;
};
export type UsernameMeter = {
  username: string;
  name: string;
  avatar?: string;
  provider_code: string;
  provider_name: string;
  meter_type: 'prepaid' | 'postpaid';
  meter_hint: string;
  verified?: boolean;
};
// What a zenerlink.ng/@tag link shows before sign-in: no meter details.
export type PublicTag = { username: string; name: string; avatar?: string; provider_name: string; verified: boolean };
export type VerifyChannels = { email: boolean; phone: boolean };
export type VerifySent = { channel: 'email' | 'phone'; sent_to: string; expires_in: number };

export type SupportMessage = { body: string; from_staff: boolean; created_at: string; author_name?: string; author_avatar?: string };
export type Ticket = {
  id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  messages: SupportMessage[];
  created_at: string;
  updated_at: string;
};
export type EmailSendResult = { sent_to: string; sent?: string[]; failed?: { email: string; message: string }[] };
export type PublicRatings = { ratings: number; avg_rating: number; stars: number[] };

export type WalletEntry = {
  id: number;
  kind: 'wallet_fund' | 'purchase' | 'refund' | string;
  amount_kobo: number;
  balance_after_kobo: number;
  memo: string;
  order_id?: string;
  created_at: string;
};
export type DeliveryChannel = 'email' | 'sms' | 'whatsapp';
export type DeliverTo = { email?: boolean; sms?: boolean; whatsapp?: boolean; phone?: string };
export type SharedToken = {
  status: 'ready' | 'used' | 'expired' | 'revealed';
  provider_name: string;
  meter_number: string;
  energy_kwh: number;
  amount_kobo: number;
  token?: string;
  expires_at: string;
};
export type StatementLine = {
  id: string;
  date: string;
  provider_name: string;
  meter_number: string;
  meter_type: string;
  status: string;
  paid_with: string;
  amount_kobo: number;
  fee_kobo: number;
  energy_kwh: number;
  token_last4: string;
};
export type Statement = {
  from: string;
  to: string;
  name: string;
  email: string;
  purchases: StatementLine[];
  wallet: WalletEntry[];
  wallet_opening_kobo: number;
  wallet_closing_kobo: number;
  spent_kobo: number;
  fees_kobo: number;
  energy_kwh: number;
  successful_purchases: number;
};

export type WalletActivity = { entries: WalletEntry[]; months: { month: string; in_kobo: number; out_kobo: number }[] };

export type ApiMeter = {
  id: string;
  label: string;
  provider_code: string;
  provider_name: string;
  meter_number: string;
  customer_name: string;
  address: string;
  meter_type: 'prepaid' | 'postpaid';
  kwh_reserve: number;
  balance_source: 'device' | 'platform_ledger';
  connectivity: 'unknown' | 'online' | 'offline';
  capabilities: { telemetry: boolean; remote_credit: boolean; remote_debit: boolean };
  is_owner: boolean;
  status: string;
  // Every token for this meter also goes to this phone (family abroad buyers pay for).
  send_token_to?: string;
};

export type Purchase = {
  id: string;
  status: string;
  meter_id: string;
  amount_kobo: number;
  energy_kwh: number;
  token: string | null;
  sandbox: boolean;
  failure_reason?: string;
  reward_earned_kobo: number;
  payment?: { reference: string; status: string; checkout_url?: string; bank_account?: { bank_name: string; account_number: string; account_name: string } };
};

export type PendingToken = { id: string; token: string; meter_id: string; energy_kwh: number; source: 'purchase' | 'share'; note: string; sandbox: boolean };
export type Recipient = { name: string; meter_number: string; last_note: string; last_kwh: number; last_shared_at: string | null };
export type Notification = { id: string; title: string; message: string; critical: boolean; kind?: string; read_at?: string | null; created_at: string };
export type Activity = { kind: string; title: string; subtitle: string; amount_kobo?: number; kwh?: number; created_at: string };
export type Tariff = { provider_code: string; provider_name: string; rate_kobo_per_kwh: number; rate_per_kwh: number };
export type Consumption = { data_source: 'device' | 'none'; days: { date: string; kwh: number }[]; time_breakdown: Record<string, number>; message?: string };
export type Session = {
  access_token: string;
  refresh_token?: string;
  expires_at: string;
  user: User;
  tenant: string;
  // With two-factor sign-in on, the first step gives only a challenge to send
  // back with a code from the authenticator app (api.twoFactor).
  two_factor_required?: boolean;
  challenge?: string;
};

let accessToken: string | null = null;
let refreshToken: string | null = readStored();
let onSignedOut: () => void = () => undefined;

function readStored(): string | null {
  if (EMBEDDED) return null;
  try {
    return localStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

function store(rt: string | null) {
  refreshToken = rt;
  if (EMBEDDED) return;
  try {
    if (rt) localStorage.setItem(REFRESH_KEY, rt);
    else localStorage.removeItem(REFRESH_KEY);
  } catch {
    /* storage blocked: session lasts for this tab only */
  }
}

export function setSignedOutHandler(fn: () => void) {
  onSignedOut = fn;
}

function adopt(s: Session): Session {
  if (s.two_factor_required) return s;
  accessToken = s.access_token;
  if (s.refresh_token) store(s.refresh_token);
  return s;
}

async function raw<T>(method: string, path: string, body?: unknown, extra: Record<string, string> = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...extra };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  else headers['X-Tenant'] = TENANT;
  const res = await fetch(`${API_URL}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data?.error ?? {};
    throw new ApiError(res.status, err.code ?? 'error', err.message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

let refreshing: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (!refreshToken) return false;
  refreshing ??= raw<Session>('POST', '/v1/auth/refresh', { refresh_token: refreshToken })
    .then((s) => (adopt(s), true))
    .catch(() => (store(null), (accessToken = null), false))
    .finally(() => (refreshing = null));
  return refreshing;
}

export async function request<T>(method: string, path: string, body?: unknown, extra?: Record<string, string>): Promise<T> {
  try {
    return await raw<T>(method, path, body, extra);
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && accessToken !== null && (await tryRefresh())) {
      return raw<T>(method, path, body, extra);
    }
    if (e instanceof ApiError && e.status === 401 && path !== '/v1/auth/login') {
      accessToken = null;
      onSignedOut();
    }
    throw e;
  }
}

const idem = () => ({ 'Idempotency-Key': crypto.randomUUID() });

export const api = {
  branding: () => raw<Branding>('GET', `/v1/branding?tenant=${encodeURIComponent(TENANT)}`),
  login: async (email: string, password: string) => adopt(await raw<Session>('POST', '/v1/auth/login', { email, password }, { 'X-Tenant': TENANT })),
  // Log in with a code sent to the customer's WhatsApp chat. sent=false: open
  // chat_link and send LOGIN, and the bot replies with the code.
  whatsappLoginStart: (phone: string) =>
    raw<{ sent: boolean; sent_to: string; chat_link: string }>('POST', '/v1/auth/whatsapp/start', { phone }, { 'X-Tenant': TENANT }),
  whatsappLoginVerify: async (phone: string, code: string) =>
    adopt(await raw<Session>('POST', '/v1/auth/whatsapp/verify', { phone, code }, { 'X-Tenant': TENANT })),
  twoFactor: async (challenge: string, code: string) => adopt(await raw<Session>('POST', '/v1/auth/two-factor', { challenge, code })),
  forgotPassword: (email: string) => raw<{ ok: boolean }>('POST', '/v1/auth/forgot-password', { email }, { 'X-Tenant': TENANT }),
  resetPassword: (code: string, password: string) =>
    raw<{ ok: boolean }>('POST', '/v1/auth/reset-password', { code, password }, { 'X-Tenant': TENANT }),
  register: async (email: string, phone: string, name: string, password: string) =>
    adopt(await raw<Session>('POST', '/v1/auth/register', { email, phone, name, password, source: signupSource() }, { 'X-Tenant': TENANT })),
  exchangeEmbedCode: async (code: string) => adopt(await raw<Session>('POST', '/v1/embed/exchange', { code })),
  resume: async () => ((await tryRefresh()) ? request<{ user: User; branding: Branding }>('GET', '/v1/me') : null),
  logout: async () => {
    const rt = refreshToken;
    accessToken = null;
    store(null);
    if (rt) await raw('POST', '/v1/auth/logout', { refresh_token: rt }).catch(() => undefined);
  },
  me: () => request<{ user: User; branding: Branding; verify_channels?: VerifyChannels; has_password?: boolean }>('GET', '/v1/me'),
  // Add or change the account email: a code goes to the new address first.
  startEmailChange: (email: string) => request<VerifySent>('POST', '/v1/me/email', { email }),
  confirmEmailChange: (code: string) => request<User>('POST', '/v1/me/email/confirm', { code }),
  sendVerifyCode: (channel: 'email' | 'phone') => request<VerifySent>('POST', '/v1/me/verify/send', { channel }),
  confirmVerifyCode: (channel: 'email' | 'phone', code: string) => request<User>('POST', '/v1/me/verify/confirm', { channel, code }),
  publicTag: (u: string) => raw<PublicTag>('GET', `/v1/public/tags/${encodeURIComponent(u)}`, undefined, { 'X-Tenant': TENANT }),
  ratings: () => raw<PublicRatings>('GET', '/v1/public/ratings', undefined, { 'X-Tenant': TENANT }),
  // fund_fee_kobo: taken from each top-up ("add ₦1,000" pays ₦1,000 + fee)
  wallet: () => request<{ balance_kobo: number; reward_balance_kobo: number; fund_fee_kobo?: number }>('GET', '/v1/wallet'),
  // callback_url: where the payment page returns the buyer (an approved origin).
  fundWallet: (amount_kobo: number, method: 'card' | 'bank_transfer', callback_url?: string) =>
    request<{ payment: Purchase['payment']; wallet: { balance_kobo: number }; sandbox: boolean }>(
      'POST',
      '/v1/wallet/fund',
      { amount_kobo, method, ...(callback_url ? { callback_url } : {}) },
      idem(),
    ),
  // The customer's own account number for funding the wallet by transfer.
  walletAccount: () => request<BankTransfer & { sandbox: boolean }>('GET', '/v1/wallet/account'),
  walletActivity: (limit = 30) => request<WalletActivity>('GET', `/v1/wallet/activity?limit=${limit}`),
  meters: () => request<{ meters: ApiMeter[] }>('GET', '/v1/meters'),
  validateMeter: (provider_code: string, meter_number: string) =>
    request<{ verified: boolean; customer_name: string; address: string; message: string }>('POST', '/v1/meters/validate', { provider_code, meter_number }),
  linkMeter: (input: { provider_code: string; meter_number: string; label: string; customer_name?: string; address?: string; meter_type?: string }) =>
    request<ApiMeter>('POST', '/v1/meters', input),
  consumption: (meterId: string, days = 7) => request<Consumption>('GET', `/v1/meters/${meterId}/consumption?days=${days}`),
  tariffs: () => request<{ tariffs: Tariff[] }>('GET', '/v1/tariffs'),
  purchase: (meter_id: string, amount_kobo: number, payment_method: string) =>
    request<Purchase>('POST', '/v1/purchases', { meter_id, amount_kobo, payment_method }, idem()),
  pendingTokens: () => request<{ tokens: PendingToken[] }>('GET', '/v1/tokens'),
  redeem: (meter_id: string, token: string) =>
    request<{ status: string; energy_kwh: number; simulated: boolean; message: string; meter: ApiMeter }>('POST', '/v1/tokens/redeem', { meter_id, token }),
  share: (input: { from_meter_id: string; to_meter_number: string; kwh: number; note: string; recipient_name: string; mode: 'direct' | 'token' }) =>
    request<{ token?: string; kwh: number; simulated: boolean }>('POST', '/v1/shares', input, idem()),
  recipients: () => request<{ recipients: Recipient[] }>('GET', '/v1/recipients'),
  removeRecipient: (meterNumber: string) => request<void>('DELETE', `/v1/recipients/${encodeURIComponent(meterNumber)}`),
  notifications: () => request<{ notifications: Notification[]; unread: number }>('GET', '/v1/notifications'),
  readAllNotifications: () => request<void>('POST', '/v1/notifications/read-all'),
  activity: () => request<{ activity: Activity[] }>('GET', '/v1/activity'),
};

// ---- Guest checkout (production buy-only site) ----
export type Disco = { provider_code: string; provider_name: string; logo_url?: string; min_purchase_kobo: number; max_purchase_kobo: number; service_fee_kobo: number; checkout_fee_kobo?: number; wallet_fee_kobo?: number; card_available?: boolean; card_fee_bps?: number; card_fee_kobo?: number; local_card_fee_bps?: number; local_card_fee_kobo?: number; local_card_fee_max_kobo?: number; rate_kobo_per_kwh?: number; vat_bps?: number };
export type PublicMeter = { verified: boolean; customer_name: string; address: string; meter_type: string; message?: string };
export type TokenProblem = 'reject' | 'used' | 'key_change' | 'wrong_meter' | 'other';

export type GuestOrder = {
  id: string;
  key?: string;
  status: string;
  provider_code: string;
  provider_name: string;
  meter_number: string;
  meter_type: string;
  customer_name: string;
  amount_kobo: number;
  fee_kobo: number;
  energy_kwh: number;
  token: string | null;
  checkout_url?: string;
  // Set while a bank-transfer checkout waits for the customer's transfer.
  bank_transfer?: BankTransfer;
  sandbox: boolean;
  message?: string;
  // Someone else bought this to pay the customer's request.
  paid_for_you?: boolean;
  created_at: string;
  // When the money arrived and when the token came back.
  paid_at?: string;
  vended_at?: string;
  // The customer said the token loaded (or the meter confirmed it): it is used.
  token_loaded_at?: string;
  // What the customer says the meter shows instead.
  token_problem?: TokenProblem;
  // The money went straight onto the meter's balance (Acrel test meter): no token.
  credited?: boolean;
};

export type MeterLive = {
  meter_number: string;
  account_name: string;
  room: string;
  online: boolean;
  supply_on: boolean | null;
  balance_kobo: number | null;
  kwh_left: number | null;
  energy_used_kwh: number | null;
  rate_kobo_per_kwh: number;
  reported_at?: string;
};

export type BulkItem = { provider_code?: string; meter_number?: string; meter_type?: string; to_username?: string; amount_kobo: number };
// failed: items not bought (and not charged); index: order id -> item position.
export type BulkResult = { orders: GuestOrder[]; failed: { index: number; code: string; message: string }[]; index: Record<string, number> };

// own: the buyer's own account, which takes any amount (our fee comes out of
// what arrives); otherwise a one-time account that takes only amount_kobo.
// rejected_kobo: a transfer of that amount was sent back for not matching.
export type BankTransfer = {
  bank_name: string;
  account_number: string;
  account_name: string;
  amount_kobo?: number;
  expires_at?: string;
  own?: boolean;
  rejected_kobo?: number;
};

export const guest = {
  // checkout: "transfer" = pay into an account number, "hosted" = a payment page.
  discos: () =>
    raw<{ discos: Disco[]; delivery_channels?: DeliveryChannel[]; checkout?: 'transfer' | 'hosted' }>('GET', '/v1/public/discos', undefined, { 'X-Tenant': TENANT }),
  tokenShare: (code: string) => raw<SharedToken>('GET', `/v1/public/token-shares/${encodeURIComponent(code)}`, undefined, { 'X-Tenant': TENANT }),
  revealTokenShare: (code: string) =>
    raw<SharedToken>('POST', `/v1/public/token-shares/${encodeURIComponent(code)}/reveal`, undefined, { 'X-Tenant': TENANT }),
  subscribe: (email: string) => raw<void>('POST', '/v1/public/subscribe', { email }, { 'X-Tenant': TENANT }),
  verify: (provider_code: string, meter_number: string, meter_type: string) =>
    raw<PublicMeter>('POST', '/v1/public/meters/verify', { provider_code, meter_number, meter_type }, { 'X-Tenant': TENANT }),
  order: (input: { provider_code: string; meter_number: string; meter_type: string; amount_kobo: number; email: string; phone: string }, idempotencyKey: string) =>
    raw<GuestOrder>('POST', '/v1/public/orders', input, { 'X-Tenant': TENANT, 'Idempotency-Key': idempotencyKey }),
  get: (id: string, key: string) =>
    raw<GuestOrder>('GET', `/v1/public/orders/${encodeURIComponent(id)}?key=${encodeURIComponent(key)}`, undefined, { 'X-Tenant': TENANT }),
};

export const koboToNaira = (k: number) => k / 100;
export const nairaToKobo = (n: number) => Math.round(n * 100);

// ---- Payment requests: "pay for my electricity" by QR / link ----
export type PaymentRequest = {
  id: string;
  code: string;
  status: 'open' | 'paying' | 'paid' | 'cancelled' | 'expired';
  amount_kobo: number;
  fee_kobo: number;
  note: string;
  requester_name: string;
  provider_code: string;
  provider_name: string;
  meter_number: string;
  meter_type: 'prepaid' | 'postpaid';
  customer_name: string;
  mine: boolean;
  paid_by_me: boolean;
  payer_name?: string;
  order_id?: string;
  token?: string;
  energy_kwh?: number;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
};

export const requests = {
  create: (input: { provider_code: string; meter_number: string; meter_type: string; amount_kobo: number; note?: string }, idempotencyKey: string) =>
    request<PaymentRequest>('POST', '/v1/requests', input, { 'Idempotency-Key': idempotencyKey }),
  mine: (limit = 20) => request<{ requests: PaymentRequest[] }>('GET', `/v1/requests?limit=${limit}`),
  get: (code: string) => request<PaymentRequest>('GET', `/v1/requests/${encodeURIComponent(code)}`),
  pay: (code: string, input: { payment_method: 'checkout' | 'wallet' }, idempotencyKey: string) =>
    request<GuestOrder>('POST', `/v1/requests/${encodeURIComponent(code)}/pay`, input, { 'Idempotency-Key': idempotencyKey }),
  cancel: (code: string) => request<PaymentRequest>('POST', `/v1/requests/${encodeURIComponent(code)}/cancel`),
  email: (code: string, emails: string[]) =>
    request<EmailSendResult>('POST', `/v1/requests/${encodeURIComponent(code)}/email`, { emails }),
};

// ---- Money out: withdrawals, refunds, reconciliation, disputes ----
export type Bank = { name: string; code: string; cbn_code: string };
export type BankLimits = { fee_kobo: number; min_kobo: number; max_kobo: number; daily_kobo: number; approval_kobo: number };
export type BankAccountLookup = { account_number: string; account_name: string; bank_code: string; bank_name: string; fee_kobo: number };
export type PayoutStatus = 'review' | 'queued' | 'sending' | 'pending' | 'successful' | 'failed' | 'rejected' | 'reversed';
export type Payout = {
  id: string;
  kind: 'withdrawal' | 'refund';
  amount_kobo: number;
  fee_kobo: number;
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  reference: string;
  status: PayoutStatus;
  review_reason?: string;
  failure_reason?: string;
  payment_reference?: string;
  note?: string;
  attempts: number;
  created_at: string;
  completed_at?: string;
  customer_name?: string;
  customer_email?: string;
};
export type Dispute = {
  id: string;
  order_id?: string;
  session_id: string;
  amount_kobo: number;
  description: string;
  provider_reference?: string;
  provider_status?: string;
  provider_message?: string;
  ticket_id?: string;
  status: 'open' | 'resolved';
  resolution?: string;
  created_at: string;
  customer_name?: string;
  customer_email?: string;
};
export type ReportResult = { outcome: 'credited' | 'pending' | 'elsewhere' | 'reported'; message: string; dispute?: Dispute };
export type PaymentForRefund = {
  reference: string;
  purpose: string;
  status: string;
  amount_kobo: number;
  created_at: string;
  customer_name: string;
  customer_email: string;
  wallet_kobo: number;
  sender_name: string;
  sender_bank: string;
  sender_account: string;
  sender_bank_code: string;
  order_id?: string;
  order_status?: string;
  refunds: Payout[];
  refundable_kobo: number;
  refundable_note?: string;
};
export type ReconRun = {
  id: string;
  day: string;
  status: 'running' | 'done' | 'failed';
  bank_count: number;
  matched: number;
  recovered: number;
  issues: number;
  error?: string;
  started_at: string;
  finished_at?: string;
};
export type ReconItem = {
  id: string;
  day: string;
  kind: string;
  reference: string;
  amount_kobo: number;
  detail: string;
  status: 'open' | 'recovered' | 'resolved';
  note?: string;
  created_at: string;
};

// ---- Customer feedback ----
export type FeedbackAsk = { ask: '' | 'purchase' | 'periodic'; order_id?: string };
// ---- Identity (KYC) ----
export type TierLimit = { tier: number; label: string; withdraw_daily_kobo: number; gift_daily_kobo: number; max_balance_kobo: number };
export type KYCStatus = {
  tier: number;
  limits: TierLimit;
  next?: TierLimit;
  verified_at: string | null;
  name: string;
  attempts_left: number;
  last?: { kind: 'bvn' | 'nin'; last4: string; status: string; reason: string; created_at: string };
  available: boolean;
};
export const kyc = {
  status: () => request<KYCStatus>('GET', '/v1/kyc'),
  verify: (kind: 'bvn' | 'nin', number: string, date_of_birth: string) => request<KYCStatus>('POST', '/v1/kyc/verify', { kind, number, date_of_birth }),
};

export const feedback = {
  prompt: (orderId?: string) => request<FeedbackAsk>('GET', `/v1/feedback/prompt${orderId ? `?order_id=${encodeURIComponent(orderId)}` : ''}`),
  send: (input: { kind: 'purchase' | 'periodic'; order_id?: string; rating?: number | null; comment?: string }) =>
    request<void>('POST', '/v1/feedback', input),
};

// The operations dashboards (revenue, compliance, feedback), for the platform admin.
export const OPS_URL = ((import.meta.env.VITE_OPS_URL as string | undefined) || 'https://zenerlink-ops.vercel.app').replace(/\/$/, '');

export const money = {
  banks: () => request<{ banks: Bank[] } & BankLimits>('GET', '/v1/payouts/banks'),
  lookup: (bank_code: string, account_number: string) => request<BankAccountLookup>('POST', '/v1/payouts/lookup', { bank_code, account_number }),
  withdraw: (input: { bank_code: string; account_number: string; amount_kobo: number; password: string; code?: string }, idempotencyKey: string) =>
    request<Payout>('POST', '/v1/payouts', input, { 'Idempotency-Key': idempotencyKey }),
  payouts: (limit = 20) => request<{ payouts: Payout[] }>('GET', `/v1/payouts?limit=${limit}`),
  report: (input: { order_id?: string; session_id?: string; amount_kobo?: number; note?: string }) =>
    request<ReportResult>('POST', '/v1/payments/report', input),
};

// ---- Saved units: electricity kept in the app, loaded or sent later ----
export type UnitGift = {
  id: string;
  code: string;
  amount_kobo: number;
  fee_kobo: number;
  energy_kwh: number;
  provider_code: string;
  note: string;
  status: 'open' | 'claimed' | 'cancelled' | 'expired';
  expires_at: string;
  claimed_at?: string;
  created_at: string;
  recipient_email?: string;
  sender_name: string;
  claimed_by_name?: string;
  mine: boolean;
  claimed_by_me: boolean;
};
export type UnitsSummary = {
  balance_kobo: number;
  gift_fee_kobo: number;
  min_kobo: number;
  max_kobo: number;
  gifts: UnitGift[];
  entries: { kind: string; title: string; amount_kobo: number; created_at: string }[];
};
export const units = {
  get: () => request<UnitsSummary>('GET', '/v1/units'),
  save: (amount_kobo: number, idempotencyKey: string) => request<UnitsSummary>('POST', '/v1/units/save', { amount_kobo }, { 'Idempotency-Key': idempotencyKey }),
  load: (input: { provider_code: string; meter_number: string; meter_type: string; amount_kobo: number }, idempotencyKey: string) =>
    request<GuestOrder>('POST', '/v1/units/load', input, { 'Idempotency-Key': idempotencyKey }),
  send: (input: { amount_kobo: number; note?: string; provider_code?: string; from: 'units' | 'wallet' }, idempotencyKey: string) =>
    request<UnitGift>('POST', '/v1/units/gifts', input, { 'Idempotency-Key': idempotencyKey }),
  gift: (code: string) => request<UnitGift>('GET', `/v1/units/gifts/${encodeURIComponent(code)}`),
  claim: (code: string) => request<UnitGift>('POST', `/v1/units/gifts/${encodeURIComponent(code)}/claim`),
  cancel: (code: string) => request<UnitGift>('POST', `/v1/units/gifts/${encodeURIComponent(code)}/cancel`),
  email: (code: string, emails: string[]) =>
    request<EmailSendResult>('POST', `/v1/units/gifts/${encodeURIComponent(code)}/email`, { emails }),
};

// ---- Zenerlink Fix: book an approved electrician, paid from the wallet ----
// The money is held until the customer gives the electrician the completion code.
export type FixService = 'meter_install' | 'meter_repair' | 'wiring' | 'solar';
export type Electrician = {
  user_id: string;
  business_name: string;
  state: string;
  area: string;
  services: FixService[];
  verified: boolean;
  jobs: number;
  rating: number | null;
  ratings: number;
  logo_at: string | null; // set when they've uploaded a shop logo
};
// An electrician's shop logo: public, cached, refreshed when logo_at changes.
export const electricianLogoUrl = (e: Pick<Electrician, 'user_id' | 'logo_at'>) =>
  e.logo_at ? `${API_URL}/v1/public/electricians/${encodeURIComponent(e.user_id)}/logo?v=${encodeURIComponent(e.logo_at)}` : null;
export type FixStatus = 'requested' | 'quoted' | 'paid' | 'done' | 'released' | 'declined' | 'cancelled' | 'refunded' | 'disputed';
export type FixJob = {
  id: string;
  status: FixStatus;
  category: string;
  category_label: string;
  description: string;
  address: string;
  area: string;
  quote_kobo: number;
  quote_note: string;
  code?: string;
  customer: { user_id: string; name: string; phone: string };
  electrician: { user_id: string; name: string; phone?: string };
  rating: number | null;
  review: string;
  dispute_reason: string;
  resolution_note: string;
  release_at?: string;
  created_at: string;
  quoted_at?: string;
  paid_at?: string;
  done_at?: string;
  released_at?: string;
  unread: number; // messages from the electrician the customer hasn't read
  last_message: string;
  last_message_at: string | null;
};
// A message in a job's conversation. Before the job is paid, phone numbers
// and emails come back replaced with "[contact hidden until the job is paid]".
export type FixMessage = { id: number; mine: boolean; from: 'customer' | 'electrician'; body: string; created_at: string };
export const fix = {
  electricians: (state = '') =>
    request<{ electricians: Electrician[]; categories: Record<string, string> }>('GET', `/v1/fix/electricians?state=${encodeURIComponent(state)}`),
  jobs: () => request<{ jobs: FixJob[] }>('GET', '/v1/fix/jobs'),
  book: (input: { electrician_id: string; category: string; description: string; address: string }) => request<FixJob>('POST', '/v1/fix/jobs', input),
  pay: (id: string) => request<FixJob>('POST', `/v1/fix/jobs/${encodeURIComponent(id)}/pay`, undefined, idem()),
  cancel: (id: string) => request<FixJob>('POST', `/v1/fix/jobs/${encodeURIComponent(id)}/cancel`),
  dispute: (id: string, reason: string) => request<FixJob>('POST', `/v1/fix/jobs/${encodeURIComponent(id)}/dispute`, { reason }),
  review: (id: string, rating: number, review: string) => request<FixJob>('POST', `/v1/fix/jobs/${encodeURIComponent(id)}/review`, { rating, review }),
  // Reading the messages also marks the conversation read.
  messages: (id: string) => request<{ messages: FixMessage[] }>('GET', `/v1/fix/jobs/${encodeURIComponent(id)}/messages`),
  sendMessage: (id: string, body: string) => request<FixMessage>('POST', `/v1/fix/jobs/${encodeURIComponent(id)}/messages`, { body }),
};

export const support = {
  tickets: () => request<{ tickets: Ticket[] }>('GET', '/v1/support/tickets'),
  team: () => request<{ team: { name: string; avatar?: string }[] }>('GET', '/v1/support/team'),
  ticket: (id: string) => request<Ticket>('GET', `/v1/support/tickets/${encodeURIComponent(id)}`),
  create: (subject: string, message: string) => request<Ticket>('POST', '/v1/support/tickets', { subject, message }),
  reply: (id: string, message: string, status = '') =>
    request<Ticket>('POST', `/v1/support/tickets/${encodeURIComponent(id)}/messages`, { message, status }),
  // Staff: every customer's tickets, and replies that notify the customer.
  all: (status = '') => request<{ tickets: Ticket[] }>('GET', `/v1/admin/support/tickets?status=${encodeURIComponent(status)}`),
  staffReply: (id: string, message: string, status = '') =>
    request<Ticket>('POST', `/v1/admin/support/tickets/${encodeURIComponent(id)}/messages`, { message, status }),
};

export const staff = {
  payouts: (status = '') => request<{ payouts: Payout[] }>('GET', `/v1/admin/payouts?status=${encodeURIComponent(status)}`),
  decide: (id: string, action: 'approve' | 'reject' | 'mark_paid' | 'mark_failed', note = '') =>
    request<Payout>('POST', `/v1/admin/payouts/${encodeURIComponent(id)}/decision`, { action, note }),
  payment: (ref: string) => request<PaymentForRefund>('GET', `/v1/admin/payments/${encodeURIComponent(ref)}`),
  refund: (ref: string, input: { amount_kobo: number; note: string; bank_code?: string; account_number?: string }, idempotencyKey: string) =>
    request<Payout>('POST', `/v1/admin/payments/${encodeURIComponent(ref)}/refund`, input, { 'Idempotency-Key': idempotencyKey }),
  recon: (status = '') => request<{ runs: ReconRun[]; items: ReconItem[] }>('GET', `/v1/admin/reconciliation?status=${encodeURIComponent(status)}`),
  runRecon: (day: string) => request<ReconRun>('POST', '/v1/admin/reconciliation/run', { day }),
  resolveRecon: (id: string, note: string) => request<void>('POST', `/v1/admin/reconciliation/items/${encodeURIComponent(id)}/resolve`, { note }),
  disputes: (status = '') => request<{ disputes: Dispute[] }>('GET', `/v1/admin/disputes?status=${encodeURIComponent(status)}`),
  resolveDispute: (id: string, resolution: string) => request<void>('POST', `/v1/admin/disputes/${encodeURIComponent(id)}/resolve`, { resolution }),
  stuck: () => request<{ purchases: StuckPurchase[] }>('GET', '/v1/admin/stuck'),
  checkStuck: (id: string) => request<StuckResult>('POST', `/v1/admin/stuck/${encodeURIComponent(id)}/check`),
  enterToken: (id: string, input: { token: string; kwh: number; note: string }) =>
    request<StuckResult>('POST', `/v1/admin/stuck/${encodeURIComponent(id)}/token`, input),
  refundStuck: (id: string, note: string) => request<StuckResult>('POST', `/v1/admin/stuck/${encodeURIComponent(id)}/refund`, { note }),
};

// Status filters on the transactions page.
export type OrderGroup = 'successful' | 'processing' | 'delayed' | 'refunded' | 'not_paid' | 'used' | 'not_loaded';

// A paid electricity purchase the DisCo hasn't answered.
export type StuckPurchase = {
  id: string;
  status: 'vending' | 'needs_review';
  reason: string;
  provider: string;
  disco_code: string;
  disco_name: string;
  meter_number: string;
  meter_type: string;
  customer_name: string;
  customer_email: string;
  amount_kobo: number;
  energy_kwh: number;
  attempts: number;
  auto_check: boolean;
  created_at: string;
  updated_at: string;
};
export type StuckResult = { status: string; message: string };

// ---- Airtime, data and cable TV (paid from the wallet) ----
export type BillCategory = 'airtime' | 'data' | 'cable';
export type BillService = { code: string; name: string };
export type BillProduct = { id: string; name: string; price_kobo: number; group?: string };
export type Bill = {
  id: string;
  category: BillCategory;
  service: string;
  service_name: string;
  recipient: string;
  customer_name: string;
  product_id: string;
  product_name: string;
  amount_kobo: number;
  fee_kobo: number;
  status: 'processing' | 'successful' | 'refunded' | 'needs_review';
  message?: string;
  sandbox: boolean;
  created_at: string;
  completed_at: string | null;
};

export const bills = {
  services: () =>
    request<{ networks: BillService[]; cable: BillService[]; airtime: { min_kobo: number; max_kobo: number } }>('GET', '/v1/bills/services'),
  products: (category: 'data' | 'cable', service: string) =>
    request<{ products: BillProduct[] }>('GET', `/v1/bills/products?category=${category}&service=${encodeURIComponent(service)}`),
  lookup: (category: BillCategory, service: string, recipient: string) =>
    request<{ network?: string; network_name?: string; phone?: string; customer_name?: string; current_package?: string }>('POST', '/v1/bills/lookup', {
      category,
      service,
      recipient,
    }),
  buy: (input: { category: BillCategory; service: string; recipient: string; product_id?: string; amount_kobo?: number }, idempotencyKey: string) =>
    request<Bill>('POST', '/v1/bills', input, { 'Idempotency-Key': idempotencyKey }),
  list: (limit = 20) => request<{ bills: Bill[] }>('GET', `/v1/bills?limit=${limit}`),
  get: (id: string) => request<Bill>('GET', `/v1/bills/${encodeURIComponent(id)}`),
};

// An auto-buy: electricity bought from the wallet every week or month, at 8:00 am Lagos time.
export type Frequency = 'once' | 'daily' | 'weekly' | 'monthly';

export type Schedule = {
  id: string;
  provider_code: string;
  provider_name: string;
  meter_number: string;
  meter_type: 'prepaid' | 'postpaid';
  customer_name: string;
  amount_kobo: number;
  frequency: Frequency;
  day: number; // weekly: 0 = Sunday … 6; monthly: 1 … 28; else 0
  minute: number; // time of day, minutes after midnight (Lagos)
  run_on?: string; // once: YYYY-MM-DD
  active: boolean;
  next_run_at: string;
  last_run_at: string | null;
  last_status: '' | 'bought' | 'waiting_funds' | 'skipped';
  last_error: string;
};

// ---- Zenerlink Business: agent applications (business.zenerlink.ng) ----
export type BusinessApplication = {
  id: string;
  business_name: string;
  business_type: string;
  business_type_label: string;
  phone: string;
  state: string;
  area: string;
  daily_sales: string;
  status: 'pending' | 'approved' | 'rejected';
  review_note: string;
  created_at: string;
};
export type BusinessApplicationInput = { business_name: string; business_type: string; phone: string; state: string; area: string; daily_sales: string };
export const business = {
  application: () => request<{ application: BusinessApplication | null }>('GET', '/v1/business/application'),
  apply: (input: BusinessApplicationInput) => request<{ application: BusinessApplication }>('POST', '/v1/business/application', input),
};

// ---- What's new and the welcome tour ----
export type UpdateItem = { tag: string; title: string; body: string; target: string };
export type ProductUpdate = { id: string; title: string; summary: string; items: UpdateItem[]; published_at: string };
export type UpdatesFeed = { updates: ProductUpdate[]; unseen: ProductUpdate[]; tour_done: boolean };
export const whatsNew = {
  feed: () => request<UpdatesFeed>('GET', '/v1/me/updates'),
  seen: () => request<void>('POST', '/v1/me/updates/seen'),
  tour: (done: boolean) => request<void>('POST', '/v1/me/tour', { done }),
};

// ---- Account orders (buy page for signed-in customers) ----
export const account = {
  order: (
    input: {
      provider_code?: string;
      meter_number?: string;
      meter_type?: string;
      // Buy for another customer by @username instead of a meter number
      to_username?: string;
      amount_kobo: number;
      // card / intl_card: the card page only, with the Nigerian or international card fee
      payment_method?: 'checkout' | 'wallet' | 'card' | 'intl_card';
      deliver_to?: DeliverTo;
      // This order's token also goes to someone else's phone (SMS and WhatsApp)
      send_to?: string;
    },
    idempotencyKey: string,
  ) => request<GuestOrder>('POST', '/v1/orders', input, { 'Idempotency-Key': idempotencyKey }),
  // A saved meter's name, and a phone every token for it also goes to ("" stops).
  updateMeter: (id: string, input: { label?: string; send_token_to?: string }) =>
    request<ApiMeter>('PATCH', `/v1/meters/${encodeURIComponent(id)}`, input),
  // Providers only this account may use (usually none), on top of the public DisCo list.
  orderProviders: () => request<{ discos: Disco[] }>('GET', '/v1/orders/providers'),
  verifyOrder: (provider_code: string, meter_number: string, meter_type: string) =>
    request<PublicMeter>('POST', '/v1/orders/verify', { provider_code, meter_number, meter_type }),
  share: (id: string) => request<{ code: string; expires_at: string }>('POST', `/v1/orders/${encodeURIComponent(id)}/share`),
  resend: (id: string) => request<{ sent_to: string }>('POST', `/v1/orders/${encodeURIComponent(id)}/resend`),
  cancel: (id: string) => request<GuestOrder>('POST', `/v1/orders/${encodeURIComponent(id)}/cancel`),
  // Did the token load? A DisCo meter can't tell us, so the customer does.
  tokenCheck: (id: string, body: { loaded: boolean; problem?: TokenProblem; note?: string }) =>
    request<GuestOrder>('POST', `/v1/orders/${encodeURIComponent(id)}/token-check`, body),
  statement: (from: string, to: string) => request<Statement>('GET', `/v1/statement?from=${from}&to=${to}`),
  orders: (limit = 20) => request<{ orders: GuestOrder[] }>('GET', `/v1/orders?limit=${limit}`),
  ordersPage: (q: { status?: OrderGroup; limit: number; offset: number }) =>
    request<{ orders: GuestOrder[]; total: number; counts: Record<OrderGroup | 'all', number> }>(
      'GET',
      `/v1/orders?limit=${q.limit}&offset=${q.offset}${q.status ? `&status=${q.status}` : ''}`,
    ),
  get: (id: string) => request<GuestOrder>('GET', `/v1/orders/${encodeURIComponent(id)}`),
  // Several meters at once from the wallet: one order (and token) per meter.
  bulk: (input: { items: BulkItem[]; deliver_to?: DeliverTo }, idempotencyKey: string) =>
    request<BulkResult>('POST', '/v1/orders/bulk', input, { 'Idempotency-Key': idempotencyKey }),
  updateProfile: (input: { name?: string; phone?: string; username?: string; username_meter_id?: string }) => request<User>('PATCH', '/v1/me', input),
  // Who @username is: a short name, their DisCo and meter type, never the meter number
  username: (u: string) => request<UsernameMeter>('GET', `/v1/usernames/${encodeURIComponent(u.replace(/^@/, ''))}`),
  setAvatar: (image: string) => request<{ avatar: string }>('PUT', '/v1/me/avatar', { image }),
  removeAvatar: () => request<{ avatar: string }>('DELETE', '/v1/me/avatar'),
  changePassword: (current_password: string, new_password: string) =>
    request<void>('POST', '/v1/me/password', { current_password, new_password }),
  removeMeter: (id: string) => request<void>('DELETE', `/v1/meters/${encodeURIComponent(id)}`),
  // A meter that reports live (Acrel): balance, power and a remote on/off.
  meterLive: (id: string) => request<MeterLive>('GET', `/v1/meters/${encodeURIComponent(id)}/live`),
  meterPower: (id: string, on: boolean) => request<MeterLive>('POST', `/v1/meters/${encodeURIComponent(id)}/power`, { on }),
  schedules: () => request<{ schedules: Schedule[] }>('GET', '/v1/schedules'),
  createSchedule: (
    input: {
      provider_code: string;
      meter_number: string;
      meter_type: string;
      amount_kobo: number;
      frequency: Frequency;
      day: number;
      minute: number;
      run_on?: string;
    },
    idempotencyKey: string,
  ) => request<Schedule>('POST', '/v1/schedules', input, { 'Idempotency-Key': idempotencyKey }),
  setScheduleActive: (id: string, active: boolean) => request<Schedule>('PATCH', `/v1/schedules/${encodeURIComponent(id)}`, { active }),
  removeSchedule: (id: string) => request<void>('DELETE', `/v1/schedules/${encodeURIComponent(id)}`),
};
