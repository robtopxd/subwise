import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';
import { QueryState } from '../components/QueryState';
import { useAuth } from '../hooks/useAuth';

interface FormValues {
  displayName: string;
  currency: 'RUB' | 'USD' | 'EUR';
  notifyDays: number;
}

export function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: () => api.me(),
  });

  const form = useForm<FormValues>({
    defaultValues: {
      displayName: user?.displayName ?? '',
      currency: user?.currency ?? 'RUB',
      notifyDays: user?.notifyDays ?? 3,
    },
  });

  useEffect(() => {
    if (profileQuery.data) {
      form.reset({
        displayName: profileQuery.data.displayName,
        currency: profileQuery.data.currency,
        notifyDays: profileQuery.data.notifyDays,
      });
    }
  }, [profileQuery.data, form]);

  const mutation = useMutation({
    mutationFn: api.updateProfile,
    onSuccess: async (data) => {
      await queryClient.setQueryData(['me'], data);
      await queryClient.setQueryData(['profile'], data);
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-3xl">Профиль</h1>
        <p className="text-[var(--color-muted)]">Имя, валюта и напоминания о платежах</p>
      </div>

      <QueryState
        isLoading={profileQuery.isLoading}
        isError={profileQuery.isError}
        error={profileQuery.error}
        onRetry={() => profileQuery.refetch()}
      >
        <form
          className="panel grid max-w-2xl gap-4 p-5"
          onSubmit={form.handleSubmit((values) =>
            mutation.mutate({
              displayName: values.displayName,
              currency: values.currency,
              notifyDays: Number(values.notifyDays),
            }),
          )}
        >
          <div className="field">
            <label>Логин</label>
            <input value={profileQuery.data?.username ?? ''} disabled />
          </div>
          <div className="field">
            <label htmlFor="displayName">Отображаемое имя</label>
            <input id="displayName" {...form.register('displayName', { required: true })} />
          </div>
          <div className="field">
            <label htmlFor="currency">Валюта по умолчанию</label>
            <select id="currency" {...form.register('currency')}>
              <option value="RUB">RUB</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="notifyDays">Напоминать за N дней до оплаты</label>
            <input
              id="notifyDays"
              type="number"
              min={0}
              max={30}
              {...form.register('notifyDays', { valueAsNumber: true })}
            />
          </div>
          {mutation.isSuccess && (
            <p className="text-sm text-[var(--color-ok)]">Профиль сохранён</p>
          )}
          {mutation.isError && (
            <p className="text-sm text-[var(--color-danger)]">
              {(mutation.error as Error).message}
            </p>
          )}
          <button className="btn btn-primary w-fit" type="submit" disabled={mutation.isPending}>
            Сохранить
          </button>
        </form>
      </QueryState>
    </div>
  );
}
