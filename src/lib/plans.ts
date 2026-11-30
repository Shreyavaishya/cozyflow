export type PlanId = 'monthly' | 'yearly' | 'lifetime';

export const PLANS: Record<PlanId, { label: string; price: number; period: string; blurb: string }> = {
  monthly:  { label: 'Monthly',  price: 49,  period: '/month', blurb: '30 days of Pro · No auto-renewal' },
  yearly:   { label: 'Yearly',   price: 399, period: '/year',  blurb: 'Save 32% · about ₹33/month' },
  lifetime: { label: 'Lifetime', price: 799, period: ' once',  blurb: 'Pay once, Pro forever' },
};

export const PRO_FEATURES = [
  'Weekly streak freeze: a missed day will not break your streak',
  'Focus heatmap, history filters, focus patterns and CSV export',
  'Extra ambient sounds (brown and white noise)',
  'All aesthetic scenes (Fireplace, Academia, Sunrise and more)',
  'Permanent Mocha Evening, Rose Dawn and Lavender Dream themes',
  'Extra accent colors and unlimited countdowns',
  'Previous weekly reflections and deeper focus insights',
  'Three premium plant varieties, three premium pots and two premium garden environments',
  'No sponsor cards',
  'Support an indie developer 💛',
];