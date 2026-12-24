import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { SubscriptionCard } from '../components/SubscriptionCard';
import { api } from '../services/api';
import { categoryLabels } from '../utils/format';

export function SubscriptionsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('active');
  const [sort, setSort] = useState('nextPayment_asc');
  const [page, setPage] = useState(1);

  const params = useMemo(() => {
    const p = new URLSearchParams({
      page: String(page),
      limit: '6',
      status,
      sort,
    });
    if (search.trim()) p.set('search', search.trim());
    if (category) p.set('category', category);
    return p;
  }, [page, status, sort, search, category]);

  const query = useQuery({
    queryKey: ['subscriptions', params.toString()],
    queryFn: () => api.subscriptions(params),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display text-3xl">Подписки</h1>
          <p className="text-[var(--color-muted)]">Поиск, фильтры и управление сервисами</p>
        </div>
        <Link to="/subscriptions/new" className="btn btn-primary">
          Новая подписка
        </Link>
      </div>

      <div className="panel grid gap-3 p-4 md:grid-cols-4">
        <div className="field md:col-span-2">
          <label htmlFor="search">Поиск</label>
          <input
            id="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Netflix, Spotify…"
          />
        </div>
        <div className="field">
          <label htmlFor="category">Категория</label>
          <select
            id="category"
            value={category}
            onChange={(e) => {
              setPage(1);
              setCategory(e.target.value);
            }}
          >
            <option value="">Все</option>
            {Object.entries(categoryLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="status">Статус</label>
          <select
            id="status"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="active">Активные</option>
            <option value="paused">Пауза</option>
            <option value="cancelled">Отменённые</option>
            <option value="all">Все</option>
          </select>
        </div>
        <div className="field md:col-span-2">
          <label htmlFor="sort">Сортировка</label>
          <select
            id="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="nextPayment_asc">Скоро оплата</option>
            <option value="nextPayment_desc">Позже оплата</option>
            <option value="price_desc">Цена по убыванию</option>
            <option value="price_asc">Цена по возрастанию</option>
            <option value="title_asc">По названию</option>
          </select>
        </div>
      </div>

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={!query.data?.items.length}
        emptyTitle="Подписки не найдены"
        emptyText="Измените фильтры или добавьте новую подписку."
        onRetry={() => query.refetch()}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {query.data?.items.map((item) => (
            <SubscriptionCard key={item.id} item={item} />
          ))}
        </div>
      </QueryState>

      {query.data && query.data.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-muted)]">
            Показано {query.data.items.length} из {query.data.total}
          </span>
          <div className="flex gap-2">
            <button
              className="btn btn-secondary"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Назад
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              disabled={page >= query.data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Далее
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
