import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { categoryLabels, fromInputDate, toInputDate } from '../utils/format';
import { QueryState } from '../components/QueryState';

const schema = z.object({
  title: z.string().min(1, 'Укажите название'),
  provider: z.string().min(1, 'Укажите провайдера'),
  category: z.enum([
    'streaming',
    'music',
    'software',
    'cloud',
    'gaming',
    'education',
    'fitness',
    'other',
  ]),
  price: z.coerce.number().positive('Цена должна быть больше 0'),
  currency: z.enum(['RUB', 'USD', 'EUR']),
  billingCycle: z.enum(['weekly', 'monthly', 'yearly']),
  nextPayment: z.string().min(1, 'Укажите дату'),
  status: z.enum(['active', 'paused', 'cancelled']),
  notes: z.string().optional(),
  url: z.string().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

type FormValues = z.infer<typeof schema>;

export function SubscriptionFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const existing = useQuery({
    queryKey: ['subscription', id],
    queryFn: () => api.subscription(id!),
    enabled: isEdit,
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      provider: '',
      category: 'streaming',
      price: 0,
      currency: 'RUB',
      billingCycle: 'monthly',
      nextPayment: toInputDate(new Date().toISOString()),
      status: 'active',
      notes: '',
      url: '',
      color: '#0D9488',
    },
  });

  useEffect(() => {
    if (existing.data) {
      form.reset({
        title: existing.data.title,
        provider: existing.data.provider,
        category: existing.data.category as FormValues['category'],
        price: existing.data.price,
        currency: existing.data.currency as FormValues['currency'],
        billingCycle: existing.data.billingCycle as FormValues['billingCycle'],
        nextPayment: toInputDate(existing.data.nextPayment),
        status: existing.data.status as FormValues['status'],
        notes: existing.data.notes,
        url: existing.data.url,
        color: existing.data.color,
      });
    }
  }, [existing.data, form]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        ...values,
        notes: values.notes || '',
        url: values.url || '',
        nextPayment: fromInputDate(values.nextPayment),
      };
      return isEdit
        ? api.updateSubscription(id!, payload)
        : api.createSubscription(payload);
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
      await queryClient.invalidateQueries({ queryKey: ['kpi'] });
      await queryClient.invalidateQueries({ queryKey: ['upcoming'] });
      navigate(`/subscriptions/${data.id}`);
    },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link to="/subscriptions" className="text-sm font-semibold text-[var(--color-brand)]">
          ← К списку
        </Link>
        <h1 className="display mt-2 text-3xl">
          {isEdit ? 'Редактирование подписки' : 'Новая подписка'}
        </h1>
      </div>

      <QueryState
        isLoading={isEdit && existing.isLoading}
        isError={isEdit && existing.isError}
        error={existing.error}
        onRetry={() => existing.refetch()}
      >
        <form
          className="panel grid gap-4 p-5 md:grid-cols-2"
          onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
        >
          <div className="field">
            <label htmlFor="title">Название</label>
            <input id="title" {...form.register('title')} />
          </div>
          <div className="field">
            <label htmlFor="provider">Провайдер</label>
            <input id="provider" {...form.register('provider')} />
          </div>
          <div className="field">
            <label htmlFor="category">Категория</label>
            <select id="category" {...form.register('category')}>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="status">Статус</label>
            <select id="status" {...form.register('status')}>
              <option value="active">Активна</option>
              <option value="paused">На паузе</option>
              <option value="cancelled">Отменена</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="price">Цена</label>
            <input id="price" type="number" step="0.01" {...form.register('price')} />
          </div>
          <div className="field">
            <label htmlFor="currency">Валюта</label>
            <select id="currency" {...form.register('currency')}>
              <option value="RUB">RUB</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="billingCycle">Период</label>
            <select id="billingCycle" {...form.register('billingCycle')}>
              <option value="weekly">Еженедельно</option>
              <option value="monthly">Ежемесячно</option>
              <option value="yearly">Ежегодно</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="nextPayment">Следующий платёж</label>
            <input id="nextPayment" type="date" {...form.register('nextPayment')} />
          </div>
          <div className="field">
            <label htmlFor="color">Цвет</label>
            <input id="color" type="color" {...form.register('color')} />
          </div>
          <div className="field">
            <label htmlFor="url">Ссылка</label>
            <input id="url" placeholder="https://" {...form.register('url')} />
          </div>
          <div className="field md:col-span-2">
            <label htmlFor="notes">Заметки</label>
            <textarea id="notes" rows={4} {...form.register('notes')} />
          </div>

          {mutation.isError && (
            <p className="md:col-span-2 text-sm text-[var(--color-danger)]">
              {(mutation.error as Error).message}
            </p>
          )}

          <div className="md:col-span-2 flex gap-3">
            <button className="btn btn-primary" type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Сохранение…' : 'Сохранить'}
            </button>
            <Link to="/subscriptions" className="btn btn-secondary">
              Отмена
            </Link>
          </div>
        </form>
      </QueryState>
    </div>
  );
}
