import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { QueryState } from '../components/QueryState';
import { api } from '../services/api';
import { categoryLabels, money } from '../utils/format';
import type { Category } from '../types';
import { useAuth } from '../hooks/useAuth';

export function StatsPage() {
  const { user } = useAuth();
  const kpiQuery = useQuery({ queryKey: ['kpi'], queryFn: api.kpi });
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: api.categories,
  });

  const chartData =
    categoriesQuery.data?.items.map((item) => ({
      ...item,
      label: categoryLabels[item.category as Category] ?? item.category,
    })) ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-3xl">Статистика</h1>
        <p className="text-[var(--color-muted)]">Структура расходов по категориям и KPI</p>
      </div>

      <QueryState
        isLoading={kpiQuery.isLoading}
        isError={kpiQuery.isError}
        error={kpiQuery.error}
        onRetry={() => kpiQuery.refetch()}
      >
        {kpiQuery.data && (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="panel p-5">
              <div className="text-sm text-[var(--color-muted)]">Средний чек / мес</div>
              <div className="display mt-2 text-2xl">
                {money(kpiQuery.data.avgCheck, user?.currency)}
              </div>
            </div>
            <div className="panel p-5">
              <div className="text-sm text-[var(--color-muted)]">Месячный бюджет</div>
              <div className="display mt-2 text-2xl">
                {money(kpiQuery.data.monthlyTotal, user?.currency)}
              </div>
            </div>
            <div className="panel p-5">
              <div className="text-sm text-[var(--color-muted)]">Годовой бюджет</div>
              <div className="display mt-2 text-2xl">
                {money(kpiQuery.data.yearlyTotal, user?.currency)}
              </div>
            </div>
          </div>
        )}
      </QueryState>

      <section className="panel p-5">
        <h2 className="display mb-4 text-xl">Расходы по категориям</h2>
        <QueryState
          isLoading={categoriesQuery.isLoading}
          isError={categoriesQuery.isError}
          error={categoriesQuery.error}
          isEmpty={!chartData.length}
          emptyTitle="Недостаточно данных для графика"
          emptyText="Добавьте активные подписки, чтобы увидеть распределение."
          onRetry={() => categoriesQuery.refetch()}
        >
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => money(value, user?.currency)}
                  labelStyle={{ fontWeight: 700 }}
                />
                <Bar dataKey="monthly" fill="#0f766e" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {chartData.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between rounded-2xl border border-[var(--color-line)] px-3 py-2"
              >
                <div>
                  <div className="font-semibold">{item.label}</div>
                  <div className="text-sm text-[var(--color-muted)]">{item.count} шт.</div>
                </div>
                <div className="font-bold">{money(item.monthly, user?.currency)}</div>
              </div>
            ))}
          </div>
        </QueryState>
      </section>
    </div>
  );
}
