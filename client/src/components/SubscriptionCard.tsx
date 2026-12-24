import { Link } from 'react-router-dom';
import type { Subscription } from '../types';
import { categoryLabels, cycleLabels, daysLabel, formatDate, money } from '../utils/format';
import type { BillingCycle, Category } from '../types';

export function SubscriptionCard({ item }: { item: Subscription }) {
  return (
    <Link
      to={`/subscriptions/${item.id}`}
      className="panel rise block p-5 transition hover:-translate-y-0.5 hover:border-[var(--color-brand)]"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="grid h-11 w-11 place-items-center rounded-2xl text-sm font-bold text-white"
            style={{ background: item.color }}
          >
            {item.title.slice(0, 1)}
          </div>
          <div>
            <div className="display text-lg">{item.title}</div>
            <div className="text-sm text-[var(--color-muted)]">{item.provider}</div>
          </div>
        </div>
        <span className="badge">
          {categoryLabels[item.category as Category] ?? item.category}
        </span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="display text-2xl">{money(item.price, item.currency)}</div>
          <div className="text-sm text-[var(--color-muted)]">
            {cycleLabels[item.billingCycle as BillingCycle] ?? item.billingCycle}
          </div>
        </div>
        <div className="text-right text-sm">
          <div className="font-semibold">{daysLabel(item.daysLeft)}</div>
          <div className="text-[var(--color-muted)]">{formatDate(item.nextPayment)}</div>
        </div>
      </div>
    </Link>
  );
}
