import { Campaign, Channel, CampaignStatus, Tenant } from '../types';

export const TENANTS: Tenant[] = [
  { id: 'tenant_abc', name: 'ABC Retail', shortName: 'ABC', accentColor: '#F97316' },
  { id: 'tenant_finpay', name: 'FinPay', shortName: 'FinPay', accentColor: '#0EA5E9' },
  { id: 'tenant_sky', name: 'Sky Airlines', shortName: 'Sky', accentColor: '#8B5CF6' },
];

export const FAILURE_BIAS: Record<string, number> = {
  cmp_abc_001: 0.05,
  cmp_abc_002: 0.33,
  cmp_finpay_001: 0.04,
  cmp_finpay_002: 0.13,
  cmp_sky_001: 0.03,
  cmp_sky_002: 0.26,
};

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();
const img = (seed: string) => `https://picsum.photos/seed/${seed}/600/300`;

function make(
  id: string,
  tenantId: string,
  name: string,
  channel: Channel,
  status: CampaignStatus,
  total: number,
  sent: number,
  failed: number,
  createdMinutesAgo: number,
  title: string,
  body: string,
  imageUrl?: string,
): Campaign {
  return {
    id,
    tenantId,
    name,
    channel,
    status,
    total,
    sent,
    failed,
    createdAt: minutesAgo(createdMinutesAgo),
    updatedAt: minutesAgo(Math.min(createdMinutesAgo, 2)),
    template: { title, body, imageUrl },
  };
}

export function createSeedCampaigns(): Campaign[] {
  return [
    // ---- Abc Retail ----
    make('cmp_abc_001', 'tenant_abc', 'Black Friday Early Access', 'EMAIL', 'RUNNING', 120000, 64200, 3100, 95,
      '{{name}}, early access starts now 🛍️',
      'Black Friday deals unlock 24 hours early for you. Tap to shop before they sell out.'),
    make('cmp_abc_002', 'tenant_abc', 'Cart Abandonment Nudge', 'PUSH', 'RUNNING', 45000, 20100, 9800, 60,
      'Still thinking it over, {{name}}?',
      'Your cart ({{order_id}}) is waiting. Complete checkout today and get free shipping.',
      img('abc-cart')),
    make('cmp_abc_003', 'tenant_abc', 'Loyalty Points Expiry', 'SMS', 'COMPLETED', 30000, 28400, 1600, 1440,
      'Abc Rewards',
      'Hi {{name}}, your 1,200 points expire in 3 days. Redeem them at abc.example/rewards'),
    make('cmp_abc_004', 'tenant_abc', 'Winter Sale Teaser', 'EMAIL', 'SCHEDULED', 80000, 0, 0, 30,
      'Winter Sale is coming ❄️',
      'Get a sneak peek at the biggest seasonal discounts, curated just for you.'),

    // ---- FinPay ----
    make('cmp_finpay_001', 'tenant_finpay', 'Suspicious Login Alert', 'PUSH', 'RUNNING', 15000, 11200, 600, 20,
      'New sign-in detected',
      'We noticed a login to your FinPay account from a new device. Was this you?'),
    make('cmp_finpay_002', 'tenant_finpay', 'Monthly Statement Ready', 'EMAIL', 'RUNNING', 200000, 90000, 14000, 180,
      'Your statement is ready',
      'Your monthly statement is now available. Log in securely to view your latest transactions.'),
    make('cmp_finpay_003', 'tenant_finpay', 'Card Activation Reminder', 'SMS', 'FAILED', 8000, 3100, 4900, 600,
      'Activate your card',
      'Use code {{code}} to activate your FinPay card. Never share this code with anyone.'),
    make('cmp_finpay_004', 'tenant_finpay', 'Referral Bonus Credited', 'PUSH', 'COMPLETED', 25000, 24100, 900, 2880,
      'You earned {{amount}} 🎉',
      'Your friend just joined FinPay. Your referral bonus has been credited to your wallet.',
      img('finpay-referral')),

    // ---- Sky Airlines ----
    make('cmp_sky_001', 'tenant_sky', 'Gate Change Alert', 'PUSH', 'RUNNING', 6000, 4800, 150, 15,
      'Gate changed for {{flight}}',
      'Your flight now departs from gate {{gate}}. Boarding starts in 40 minutes.'),
    make('cmp_sky_002', 'tenant_sky', 'Check-in Opens', 'SMS', 'RUNNING', 52000, 21000, 7200, 45,
      'Check-in is open',
      'Check in for {{flight}} now and choose your preferred seat before it fills up.'),
    make('cmp_sky_003', 'tenant_sky', 'Delay Compensation Notice', 'EMAIL', 'COMPLETED', 18000, 17700, 300, 4320,
      'About your delayed flight',
      "We're sorry about the delay on {{flight}}. Your compensation of {{amount}} is on its way."),
  ];
}