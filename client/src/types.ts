export type Category =
  | 'streaming'
  | 'music'
  | 'software'
  | 'cloud'
  | 'gaming'
  | 'education'
  | 'fitness'
  | 'other';

export type BillingCycle = 'weekly' | 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';
export type Currency = 'RUB' | 'USD' | 'EUR';

export interface User {
  id: string;
  username: string;
  displayName: string;
  currency: Currency;
  notifyDays: number;
  createdAt?: string;
}

export interface Payment {
  id: string;
  amount: number;
  currency: Currency | string;
  paidAt: string;
  note: string;
}

export interface Subscription {
  id: string;
  title: string;
  provider: string;
  category: Category | string;
  price: number;
  currency: Currency | string;
  billingCycle: BillingCycle | string;
  nextPayment: string;
  status: SubscriptionStatus | string;
  notes: string;
  url: string;
  color: string;
  daysLeft?: number;
  monthlyCost?: number;
  createdAt?: string;
  updatedAt?: string;
  payments?: Payment[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Kpi {
  activeCount: number;
  monthlyTotal: number;
  yearlyTotal: number;
  upcomingCount: number;
  avgCheck: number;
}

export interface CategoryStat {
  category: string;
  count: number;
  monthly: number;
}

export interface CalendarResponse {
  year: number;
  month: number;
  due: Array<{
    id: string;
    title: string;
    price: number;
    currency: string;
    date: string;
    color: string;
    type: 'due';
  }>;
  paid: Array<{
    id: string;
    title: string;
    price: number;
    currency: string;
    date: string;
    color: string;
    type: 'paid';
  }>;
}
