import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { QueryState } from '../components/QueryState';
import { api } from '../services/api';
import { formatDate, money } from '../utils/format';

export function CalendarPage() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  const query = useQuery({
    queryKey: ['calendar', year, month],
    queryFn: () => api.calendar(year, month),
  });

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = (new Date(year, month - 1, 1).getDay() + 6) % 7;

  const eventsByDay = useMemo(() => {
    const map = new Map<number, Array<{ id: string; title: string; color: string; type: string; price: number; currency: string }>>();
    const push = (date: string, item: { id: string; title: string; color: string; type: string; price: number; currency: string }) => {
      const day = new Date(date).getDate();
      const list = map.get(day) ?? [];
      list.push(item);
      map.set(day, list);
    };
    query.data?.due.forEach((d) => push(d.date, d));
    query.data?.paid.forEach((p) => push(p.date, p));
    return map;
  }, [query.data]);

  const shiftMonth = (delta: number) => {
    const date = new Date(year, month - 1 + delta, 1);
    setYear(date.getFullYear());
    setMonth(date.getMonth() + 1);
  };

  const title = new Date(year, month - 1, 1).toLocaleDateString('ru-RU', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="display text-3xl">Календарь платежей</h1>
          <p className="text-[var(--color-muted)]">Предстоящие списания и уже отмеченные оплаты</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" type="button" onClick={() => shiftMonth(-1)}>
            ←
          </button>
          <div className="panel px-4 py-2 font-semibold capitalize">{title}</div>
          <button className="btn btn-secondary" type="button" onClick={() => shiftMonth(1)}>
            →
          </button>
        </div>
      </div>

      <QueryState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        onRetry={() => query.refetch()}
      >
        <div className="panel overflow-hidden p-4">
          <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
            {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-24 rounded-2xl bg-transparent" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const events = eventsByDay.get(day) ?? [];
              return (
                <div
                  key={day}
                  className="min-h-24 rounded-2xl border border-[var(--color-line)] bg-white p-2"
                >
                  <div className="mb-1 text-sm font-bold">{day}</div>
                  <div className="space-y-1">
                    {events.slice(0, 3).map((event) => (
                      <Link
                        key={`${event.type}-${event.id}`}
                        to={event.type === 'due' ? `/subscriptions/${event.id}` : '/subscriptions'}
                        className="block truncate rounded-lg px-1.5 py-1 text-[10px] font-semibold text-white"
                        style={{ background: event.color }}
                        title={`${event.title} · ${money(event.price, event.currency)}`}
                      >
                        {event.type === 'paid' ? '✓ ' : ''}
                        {event.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="panel p-5">
            <h2 className="display mb-3 text-xl">К оплате</h2>
            <QueryState
              isEmpty={!query.data?.due.length}
              emptyTitle="Нет списаний в этом месяце"
              emptyText="Активные подписки с датой оплаты в выбранном месяце появятся здесь."
            >
              <div className="space-y-2">
                {query.data?.due.map((item) => (
                  <Link
                    key={item.id}
                    to={`/subscriptions/${item.id}`}
                    className="flex items-center justify-between rounded-2xl border border-[var(--color-line)] px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold">{item.title}</div>
                      <div className="text-sm text-[var(--color-muted)]">{formatDate(item.date)}</div>
                    </div>
                    <div className="font-bold">{money(item.price, item.currency)}</div>
                  </Link>
                ))}
              </div>
            </QueryState>
          </section>
          <section className="panel p-5">
            <h2 className="display mb-3 text-xl">Уже оплачено</h2>
            <QueryState
              isEmpty={!query.data?.paid.length}
              emptyTitle="Оплат пока нет"
              emptyText="Отметьте платёж на карточке подписки."
            >
              <div className="space-y-2">
                {query.data?.paid.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-2xl border border-[var(--color-line)] px-3 py-2"
                  >
                    <div>
                      <div className="font-semibold">{item.title}</div>
                      <div className="text-sm text-[var(--color-muted)]">{formatDate(item.date)}</div>
                    </div>
                    <div className="font-bold">{money(item.price, item.currency)}</div>
                  </div>
                ))}
              </div>
            </QueryState>
          </section>
        </div>
      </QueryState>
    </div>
  );
}
