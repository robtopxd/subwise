import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuthStore } from '../store/authStore';

export function SettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);

  const deleteMutation = useMutation({
    mutationFn: api.deleteAccount,
    onSuccess: async () => {
      setUser(null);
      queryClient.clear();
      navigate('/register');
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="display text-3xl">Настройки</h1>
        <p className="text-[var(--color-muted)]">Безопасность аккаунта и служебные действия</p>
      </div>

      <section className="panel max-w-2xl space-y-4 p-5">
        <h2 className="display text-xl">О проекте</h2>
        <p className="text-[var(--color-muted)]">
          SubWise помогает учитывать личные подписки, ближайшие списания и структуру месячных
          расходов. Данные хранятся на сервере и доступны после входа.
        </p>
      </section>

      <section className="panel max-w-2xl space-y-4 border-[var(--color-danger)]/30 p-5">
        <h2 className="display text-xl text-[var(--color-danger)]">Опасная зона</h2>
        <p className="text-sm text-[var(--color-muted)]">
          Удаление аккаунта сотрёт профиль, подписки и историю платежей без возможности восстановления.
        </p>
        <button
          className="btn btn-danger"
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() => {
            if (confirm('Удалить аккаунт? Для подтверждения на сервер уйдёт слово «подтверждаю».')) {
              deleteMutation.mutate();
            }
          }}
        >
          Удалить аккаунт
        </button>
        {deleteMutation.isError && (
          <p className="text-sm text-[var(--color-danger)]">
            {(deleteMutation.error as Error).message}
          </p>
        )}
      </section>
    </div>
  );
}
