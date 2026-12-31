/**
 * Lets creators pay per 1,000 views. Kreatli only lists these jobs: views are counted and paid outside the marketplace.
 * To stop offering it, set NEXT_PUBLIC_PER_VIEW_PAY_OPEN=false in Vercel and redeploy. The pages that mention it, like
 * /hire and /clipping-jobs, need a text change too.
 */
export const IS_PER_VIEW_PAY_OPEN = process.env.NEXT_PUBLIC_PER_VIEW_PAY_OPEN !== 'false';

export const PAYMENT_TYPES = {
  PER_CLIP: 'per-clip',
  HOURLY: 'per-hour',
  PER_PROJECT: 'per-project',
  PER_MONTH: 'per-month',
  PER_YEAR: 'per-year',
  PER_1000_VIEWS: 'per-1000-views',
};

// Yearly pay is no longer offered, but older jobs still have it.
export const PAYMENT_TYPE_OPTIONS = [
  { label: 'Per clip', value: PAYMENT_TYPES.PER_CLIP },
  { label: 'Project', value: PAYMENT_TYPES.PER_PROJECT },
  { label: 'Hourly', value: PAYMENT_TYPES.HOURLY },
  { label: 'Monthly', value: PAYMENT_TYPES.PER_MONTH },
  ...(IS_PER_VIEW_PAY_OPEN ? [{ label: 'Per 1,000 views', value: PAYMENT_TYPES.PER_1000_VIEWS }] : []),
];

export const PAYMENT_TYPE_SHORTS = {
  [PAYMENT_TYPES.PER_CLIP]: 'per clip',
  [PAYMENT_TYPES.PER_PROJECT]: 'per project',
  [PAYMENT_TYPES.HOURLY]: 'per hour',
  [PAYMENT_TYPES.PER_MONTH]: 'per month',
  [PAYMENT_TYPES.PER_YEAR]: 'per year',
  [PAYMENT_TYPES.PER_1000_VIEWS]: 'per 1,000 views',
};

/** Shown as a guide in the job form. Same figures as /guides/clipper-pay-rates: change them together. */
export const TYPICAL_RATES: Partial<Record<string, string>> = {
  [PAYMENT_TYPES.PER_CLIP]:
    'Typical rates: $15 to $35 for a simple clip, $30 to $50 for mid-level edits, $50 to $75+ for complex ones.',
  [PAYMENT_TYPES.PER_MONTH]: 'Typical monthly deals run from about $800 to $3,500+, depending on how many clips you need.',
  [PAYMENT_TYPES.PER_1000_VIEWS]: 'Typical rates: about $0.50 to $3 per 1,000 views.',
};

const TURNAROUNDS = {
  HOURS_24: 'hours-24',
  HOURS_48: 'hours-48',
  DAYS_3: 'days-3',
  WEEK: 'week',
} as const;

export const TURNAROUND_LABELS = {
  [TURNAROUNDS.HOURS_24]: '24-hour',
  [TURNAROUNDS.HOURS_48]: '48-hour',
  [TURNAROUNDS.DAYS_3]: '3-day',
  [TURNAROUNDS.WEEK]: '1-week',
};

export const TURNAROUND_OPTIONS = [
  { label: '24 hours', value: TURNAROUNDS.HOURS_24 },
  { label: '48 hours', value: TURNAROUNDS.HOURS_48 },
  { label: '3 days', value: TURNAROUNDS.DAYS_3 },
  { label: '1 week', value: TURNAROUNDS.WEEK },
];

const PAYMENT_PREFERENCES = {
  CASH: 'cash',
  CREDIT_CARD: 'credit-card',
  BANK_TRANSFER: 'bank-transfer',
  PAYPAL: 'paypal',
  WISE: 'wise',
  CRYPTO: 'crypto',
};

export const PAYMENT_PREFERENCES_LABELS = {
  [PAYMENT_PREFERENCES.CASH]: 'Cash',
  [PAYMENT_PREFERENCES.CREDIT_CARD]: 'Credit Card',
  [PAYMENT_PREFERENCES.BANK_TRANSFER]: 'Bank Transfer',
  [PAYMENT_PREFERENCES.PAYPAL]: 'PayPal',
  [PAYMENT_PREFERENCES.WISE]: 'Wise',
  [PAYMENT_PREFERENCES.CRYPTO]: 'Crypto',
};

export const PAYMENT_PREFERENCES_ICONS = {
  [PAYMENT_PREFERENCES.CASH]: 'cash',
  [PAYMENT_PREFERENCES.CREDIT_CARD]: 'creditCard',
  [PAYMENT_PREFERENCES.BANK_TRANSFER]: 'bank',
  [PAYMENT_PREFERENCES.PAYPAL]: 'paypal',
  [PAYMENT_PREFERENCES.WISE]: 'send',
  [PAYMENT_PREFERENCES.CRYPTO]: 'bitcoin',
} as const;

// Cash is no longer offered, but older jobs still have it.
export const PAYMENT_PREFERENCE_OPTIONS = [
  { label: PAYMENT_PREFERENCES_LABELS[PAYMENT_PREFERENCES.CREDIT_CARD], value: PAYMENT_PREFERENCES.CREDIT_CARD },
  { label: PAYMENT_PREFERENCES_LABELS[PAYMENT_PREFERENCES.BANK_TRANSFER], value: PAYMENT_PREFERENCES.BANK_TRANSFER },
  { label: PAYMENT_PREFERENCES_LABELS[PAYMENT_PREFERENCES.PAYPAL], value: PAYMENT_PREFERENCES.PAYPAL },
  { label: PAYMENT_PREFERENCES_LABELS[PAYMENT_PREFERENCES.WISE], value: PAYMENT_PREFERENCES.WISE },
  { label: PAYMENT_PREFERENCES_LABELS[PAYMENT_PREFERENCES.CRYPTO], value: PAYMENT_PREFERENCES.CRYPTO },
];
