import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';
  const form = useForm({
    defaultValues: { username: 'demo', password: 'demo1234' },
  });

  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  return (
    <AuthShell
      title="Вход в SubWise"
      subtitle="Управляйте подписками и ближайшими платежами"
      footer={
        <>
          Нет аккаунта?{' '}
          <Link to="/register" className="font-semibold text-[var(--color-brand)]">
            Зарегистрироваться
          </Link>
        </>
      }
    >
      <form
        className="grid gap-4"
        onSubmit={form.handleSubmit(async (values) => {
          await login.mutateAsync(values);
          navigate(from);
        })}
      >
        <div className="field">
          <label htmlFor="username">Логин</label>
          <input id="username" {...form.register('username', { required: true })} />
        </div>
        <div className="field">
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            {...form.register('password', { required: true })}
          />
        </div>
        {login.isError && (
          <p className="text-sm text-[var(--color-danger)]">{(login.error as Error).message}</p>
        )}
        <button className="btn btn-primary" type="submit" disabled={login.isPending}>
          {login.isPending ? 'Входим…' : 'Войти'}
        </button>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const form = useForm({
    defaultValues: { username: '', password: '', displayName: '' },
  });

  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  return (
    <AuthShell
      title="Регистрация"
      subtitle="Создайте аккаунт за минуту"
      footer={
        <>
          Уже есть аккаунт?{' '}
          <Link to="/login" className="font-semibold text-[var(--color-brand)]">
            Войти
          </Link>
        </>
      }
    >
      <form
        className="grid gap-4"
        onSubmit={form.handleSubmit(async (values) => {
          await register.mutateAsync(values);
          navigate('/');
        })}
      >
        <div className="field">
          <label htmlFor="displayName">Имя</label>
          <input id="displayName" {...form.register('displayName', { required: true })} />
        </div>
        <div className="field">
          <label htmlFor="username">Логин</label>
          <input id="username" {...form.register('username', { required: true })} />
        </div>
        <div className="field">
          <label htmlFor="password">Пароль</label>
          <input
            id="password"
            type="password"
            {...form.register('password', { required: true, minLength: 6 })}
          />
        </div>
        {register.isError && (
          <p className="text-sm text-[var(--color-danger)]">
            {(register.error as Error).message}
          </p>
        )}
        <button className="btn btn-primary" type="submit" disabled={register.isPending}>
          {register.isPending ? 'Создаём…' : 'Создать аккаунт'}
        </button>
      </form>
    </AuthShell>
  );
}

function AuthShell({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="panel w-full max-w-md rise p-6 md:p-8">
        <div className="mb-6">
          <div className="display text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-brand)]">
            SubWise
          </div>
          <h1 className="display mt-2 text-3xl">{title}</h1>
          <p className="mt-2 text-[var(--color-muted)]">{subtitle}</p>
        </div>
        {children}
        <div className="mt-5 text-sm text-[var(--color-muted)]">{footer}</div>
      </div>
    </div>
  );
}
