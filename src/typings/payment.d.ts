export namespace Payment {
  export type Type = 'per-clip' | 'per-hour' | 'per-project' | 'per-month' | 'per-year' | 'per-1000-views';
  export type Preference = 'Cash' | 'Credit Card' | 'Bank Transfer' | 'PayPal' | 'Wise' | 'Crypto';
  export type Turnaround = 'hours-24' | 'hours-48' | 'days-3' | 'week';
}
