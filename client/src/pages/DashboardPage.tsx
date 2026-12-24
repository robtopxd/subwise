import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { SubscriptionCard } from '../components/SubscriptionCard';
import { api } from '../services/api';
import { money } from '../utils/format';
import { useAuth } from '../hooks/useAuth';

export function DashboardPage() {
  const { user } = useAuth();
  const kpiQuery = useQuery({ queryKey: ['kpi'], queryFn: api.kpi });
  const upcomingQuery = useQuery({
    queryKey: ['upcoming', 14],
    queryFn: () => api.upcoming(14),
  });

  return (
    <div className="space-y-6 pb-4">
      <section className="panel rise overflow-hidden p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-brand)]">
              SubWise
            </p>
            <h1 className="display text-3xl md:text-4xl">Привет, {user?.displayName}</h1>
            <p className="mt-2 max-w-xl text-[var(--color-muted)]">
              Следите за ближайшими списаниями, месячным бюджетом и историей платежей в одном месте.
            </p>
          </div>
          <Link to="/subscriptions/new" className="btn btn-primary">
            Добавить подписку
          </Link>
        </div>
      </section>

      <QueryState
        isLoading={kpiQuery.isLoading}
        isError={kpiQuery.isError}
        error={kpiQuery.error}
        onRetry={() => kpiQuery.refetch()}
      >
        {kpiQuery.data && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Активных', value: String(kpiQuery.data.activeCount) },
              {
                label: 'В месяц',
                value: money(kpiQuery.data.monthlyTotal, user?.currency),
              },
              {
                label: 'В год',
                value: money(kpiQuery.data.yearlyTotal, user?.currency),
              },
              { label: 'Ближайшие 7 дней', value: String(kpiQuery.data.upcomingCount) },
            ].map((card) => (
              <div key={card.label} className="panel rise p-5">
                <div className="text-sm text-[var(--color-muted)]">{card.label}</div>
                <div className="display mt-2 text-2xl">{card.value}</div>
              </div>
            ))}
          </div>
        )}
      </QueryState>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="display text-2xl">Ближайшие платежи</h2>
          <Link to="/calendar" className="text-sm font-semibold text-[var(--color-brand)]">
            Календарь
          </Link>
        </div>
        <QueryState
          isLoading={upcomingQuery.isLoading}
          isError={upcomingQuery.isError}
          error={upcomingQuery.error}
          isEmpty={!upcomingQuery.data?.items.length}
          emptyTitle="Нет платежей в ближайшие 14 дней"
          emptyText="Когда появятся активные подписки с ближайшей датой оплаты, они отобразятся здесь."
          onRetry={() => upcomingQuery.refetch()}
        >
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingQuery.data?.items.map((item) => (
              <SubscriptionCard key={item.id} item={item} />
            ))}
          </div>
        </QueryState>
      </section>
    </div>
  );
}
