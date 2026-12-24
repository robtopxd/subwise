import type { BillingCycle, Category } from '../types';

const currencyMap: Record<string, string> = {
  RUB: '₽',
  USD: '$',
  EUR: '€',
};

export const categoryLabels: Record<Category, string> = {
  streaming: 'Стриминг',
  music: 'Музыка',
  software: 'Софт',
  cloud: 'Облако',
  gaming: 'Игры',
  education: 'Обучение',
  fitness: 'Фитнес',
  other: 'Другое',
};

export const cycleLabels: Record<BillingCycle, string> = {
  weekly: 'Раз в неделю',
  monthly: 'Раз в месяц',
  yearly: 'Раз в год',
};

export function money(amount: number, currency = 'RUB') {
  const symbol = currencyMap[currency] ?? currency;
  return `${amount.toLocaleString('ru-RU', {
    maximumFractionDigits: 2,
  })} ${symbol}`;
}

export function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function daysLabel(days?: number) {
  if (days === undefined) return '—';
  if (days < 0) return `просрочено на ${Math.abs(days)} дн.`;
  if (days === 0) return 'сегодня';
  if (days === 1) return 'завтра';
  return `через ${days} дн.`;
}

export function toInputDate(value?: string) {
  if (!value) return '';
  const d = new Date(value);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function fromInputDate(value: string) {
  return new Date(`${value}T12:00:00`).toISOString();
}
