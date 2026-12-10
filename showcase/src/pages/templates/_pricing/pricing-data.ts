// Content for the pricing template (/templates/pricing).
// Folio is a sample docs hosting product. The prices are examples.

export type Billing = 'monthly' | 'yearly';

export interface Plan {
  id: 'starter' | 'team' | 'business';
  name: string;
  summary: string;
  /** Price per unit per month when billed monthly, in US dollars. */
  monthly: number;
  /** Price per unit per month when billed yearly, in US dollars. */
  yearly: number;
  /** What the price counts, for example "per editor / month". */
  unit: string;
  cta: { label: string; href: string };
  features: string[];
  featured?: boolean;
}

export const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    summary: 'For one person or a small open source project.',
    monthly: 0,
    yearly: 0,
    unit: 'for one site',
    cta: { label: 'Start for free', href: '/templates/auth?plan=starter' },
    features: [
      '1 docs site',
      'Up to 3 editors',
      'Full-text search',
      'Clear Paper theme with text-size control',
      'Community forum support',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    summary: 'For product teams that publish docs every week.',
    monthly: 12,
    yearly: 10,
    unit: 'per editor / month',
    cta: { label: 'Start Team trial', href: '/templates/auth?plan=team' },
    features: [
      'Everything in Starter',
      '5 docs sites',
      'Up to 25 editors',
      'Custom domain with HTTPS',
      'Version history for 90 days',
      'Page analytics and reader feedback',
      'Email support, reply within 2 business days',
    ],
    featured: true,
  },
  {
    id: 'business',
    name: 'Business',
    summary: 'For companies with many products and strict security rules.',
    monthly: 29,
    yearly: 24,
    unit: 'per editor / month',
    cta: { label: 'Start Business trial', href: '/templates/auth?plan=business' },
    features: [
      'Everything in Team',
      'Unlimited sites and editors',
      'Single sign-on with SAML or OIDC',
      'Audit log kept for 1 year',
      'Unlimited version history',
      '99.9% uptime SLA',
      'Priority support, reply within 8 hours',
    ],
  },
];

export const enterprise = {
  name: 'Enterprise',
  summary:
    'For organizations that need a custom contract, data residency and a named support team. Pricing depends on editors, sites and support hours.',
  features: [
    'Everything in Business',
    'SCIM user provisioning',
    'Data residency in the EU or the US',
    '99.95% uptime SLA',
    'Dedicated success manager',
    'Security review and custom terms',
  ],
};

/** Yearly saving in percent, rounded down to the smallest saving across paid plans. */
export const yearlySaving = Math.min(
  ...plans
    .filter((plan) => plan.monthly > 0)
    .map((plan) => Math.floor((1 - plan.yearly / plan.monthly) * 100)),
);

export const formatUsd = (value: number): string => `$${value.toLocaleString('en-US')}`;

export const planNames = ['Starter', 'Team', 'Business', 'Enterprise'] as const;

/** One value per plan, in planNames order. true and false render as icons with a text label. */
export type CellValue = string | boolean;

export interface ComparisonRow {
  feature: string;
  values: [CellValue, CellValue, CellValue, CellValue];
}

export interface ComparisonGroup {
  label: string;
  rows: ComparisonRow[];
}

export const comparison: ComparisonGroup[] = [
  {
    label: 'Publishing',
    rows: [
      { feature: 'Docs sites', values: ['1', '5', 'Unlimited', 'Unlimited'] },
      { feature: 'Editors', values: ['Up to 3', 'Up to 25', 'Unlimited', 'Unlimited'] },
      { feature: 'Readers', values: ['Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'] },
      { feature: 'Custom domain with HTTPS', values: [false, true, true, true] },
      { feature: 'Version history', values: ['7 days', '90 days', 'Unlimited', 'Unlimited'] },
    ],
  },
  {
    label: 'Reading experience',
    rows: [
      { feature: 'Full-text search', values: [true, true, true, true] },
      { feature: 'Text-size control, 100% to 150%', values: [true, true, true, true] },
      { feature: 'Page analytics', values: [false, true, true, true] },
      { feature: 'Reader feedback widget', values: [false, true, true, true] },
    ],
  },
  {
    label: 'Security',
    rows: [
      { feature: 'Single sign-on (SAML, OIDC)', values: [false, false, true, true] },
      { feature: 'Audit log', values: [false, false, '1 year', 'Custom retention'] },
      { feature: 'SCIM user provisioning', values: [false, false, false, true] },
      { feature: 'Data residency (EU or US)', values: [false, false, false, true] },
    ],
  },
  {
    label: 'Support',
    rows: [
      { feature: 'Support channel', values: ['Community forum', 'Email', 'Priority email', 'Named team'] },
      { feature: 'First reply', values: ['Best effort', '2 business days', '8 hours', '1 hour, all day'] },
      { feature: 'Uptime SLA', values: [false, false, '99.9%', '99.95%'] },
    ],
  },
];

export interface Faq {
  question: string;
  answer: string;
}

export const faqs: Faq[] = [
  {
    question: 'Can I switch between monthly and yearly billing?',
    answer:
      'Yes, at any time in Settings, then Billing. When you move to yearly billing, we credit the unused part of your current month. When you move to monthly billing, the change starts at the end of your yearly term.',
  },
  {
    question: 'Who counts as an editor?',
    answer:
      'Anyone who can create, edit or publish pages. Readers never count, and every plan has unlimited readers.',
  },
  {
    question: 'What happens when the 14-day trial ends?',
    answer:
      'If you have not added a payment method, your workspace moves to Starter. Your pages stay. Sites beyond the first one go offline until you upgrade.',
  },
  {
    question: 'Do you offer discounts for nonprofits and schools?',
    answer:
      'Yes. Registered nonprofits and accredited schools get 50% off Team and Business. Contact sales with proof of status.',
  },
  {
    question: 'Which payment methods do you accept?',
    answer:
      'Visa, Mastercard and American Express on every plan. Business and Enterprise can also pay by bank transfer against an invoice.',
  },
  {
    question: 'Can I cancel at any time?',
    answer:
      'Yes. Monthly plans stop at the end of the current month. Yearly plans stay active until the end of the term. You can export every page as Markdown before you leave.',
  },
];
