export type BillingCycle = 'weekly' | 'monthly' | 'yearly';

export function addBillingCycle(date: Date, cycle: BillingCycle): Date {
  const next = new Date(date);
  if (cycle === 'weekly') next.setDate(next.getDate() + 7);
  else if (cycle === 'yearly') next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

export function monthlyEquivalent(price: number, cycle: BillingCycle): number {
  if (cycle === 'weekly') return (price * 52) / 12;
  if (cycle === 'yearly') return price / 12;
  return price;
}

export function yearlyEquivalent(price: number, cycle: BillingCycle): number {
  if (cycle === 'weekly') return price * 52;
  if (cycle === 'yearly') return price;
  return price * 12;
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function daysUntil(date: Date, from = new Date()): number {
  const ms = startOfDay(date).getTime() - startOfDay(from).getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}
