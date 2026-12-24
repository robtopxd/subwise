import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { api } from '../services/api';
import {
  categoryLabels,
  cycleLabels,
  daysLabel,
  formatDate,
  money,
} from '../utils/format';
import type { BillingCycle, Category } from '../types';

export function SubscriptionDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['subscription', id],
    queryFn: () => api.subscription(id),
    enabled: Boolean(id),
  });

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['subscription', id] });
    await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    await queryClient.invalidateQueries({ queryKey: ['kpi'] });
    await queryClient.invalidateQueries({ queryKey: ['upcoming'] });
    await queryClient.invalidateQueries({ queryKey: ['calendar'] });
  };

  const payMutation = useMutation({
    mutationFn: () => api.markPaid(id),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.deleteSubscription(id),
    onSuccess: async () => {
      await invalidate();
      navigate('/subscriptions');
    },
  });

  return (
    <div className="space-y-5">
      <Link to="/subscriptions" className="text-sm font-semibold text-[var(--color-brand)]">
        ← К списку
      </Link>

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
      >
        {query.data && (
          <>
            <section className="panel rise p-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div className="flex items-start gap-4">
                  <div
                    className="grid h-14 w-14 place-items-center rounded-2xl text-xl font-bold text-white"
                    style={{ background: query.data.color }}
                  >
                    {query.data.title.slice(0, 1)}
                  </div>
                  <div>
                    <h1 className="display text-3xl">{query.data.title}</h1>
                    <p className="text-[var(--color-muted)]">{query.data.provider}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="badge">
                        {categoryLabels[query.data.category as Category] ?? query.data.category}
                      </span>
                      <span className="badge">{query.data.status}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/subscriptions/${id}/edit`} className="btn btn-secondary">
                    Изменить
                  </Link>
                  <button
                    className="btn btn-primary"
                    type="button"
                    disabled={payMutation.isPending}
                    onClick={() => payMutation.mutate()}
                  >
                    Отметить оплату
                  </button>
                  <button
                    className="btn btn-danger"
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => {
                      if (confirm('Удалить подписку безвозвратно?')) deleteMutation.mutate();
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </section>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="panel p-5">
                <div className="text-sm text-[var(--color-muted)]">Стоимость</div>
                <div className="display mt-2 text-2xl">
                  {money(query.data.price, query.data.currency)}
                </div>
                <div className="mt-1 text-sm text-[var(--color-muted)]">
                  {cycleLabels[query.data.billingCycle as BillingCycle]}
                </div>
              </div>
              <div className="panel p-5">
                <div className="text-sm text-[var(--color-muted)]">Следующий платёж</div>
                <div className="display mt-2 text-2xl">{formatDate(query.data.nextPayment)}</div>
                <div className="mt-1 text-sm text-[var(--color-muted)]">
                  {daysLabel(query.data.daysLeft)}
                </div>
              </div>
              <div className="panel p-5">
                <div className="text-sm text-[var(--color-muted)]">В месяц ≈</div>
                <div className="display mt-2 text-2xl">
                  {money(query.data.monthlyCost ?? query.data.price, query.data.currency)}
                </div>
                {query.data.url ? (
                  <a
                    href={query.data.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-sm font-semibold text-[var(--color-brand)]"
                  >
                    Открыть сервис
                  </a>
                ) : (
                  <div className="mt-1 text-sm text-[var(--color-muted)]">Ссылка не указана</div>
                )}
              </div>
            </div>

            {query.data.notes && (
              <section className="panel p-5">
                <h2 className="display mb-2 text-xl">Заметки</h2>
                <p className="whitespace-pre-wrap text-[var(--color-muted)]">{query.data.notes}</p>
              </section>
            )}

            <section className="panel p-5">
              <h2 className="display mb-4 text-xl">История платежей</h2>
              <QueryState
                isEmpty={!query.data.payments?.length}
                emptyTitle="Платежей пока нет"
                emptyText="Отметьте первую оплату, чтобы начать историю."
              >
                <div className="space-y-3">
                  {query.data.payments?.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between rounded-2xl border border-[var(--color-line)] bg-white px-4 py-3"
                    >
                      <div>
                        <div className="font-semibold">{formatDate(payment.paidAt)}</div>
                        <div className="text-sm text-[var(--color-muted)]">
                          {payment.note || 'Оплата отмечена'}
                        </div>
                      </div>
                      <div className="font-bold">
                        {money(payment.amount, payment.currency)}
                      </div>
                    </div>
                  ))}
                </div>
              </QueryState>
            </section>
          </>
        )}
      </QueryState>
    </div>
  );
}
