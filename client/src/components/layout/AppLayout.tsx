import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const links = [
  { to: '/', label: 'Обзор' },
  { to: '/subscriptions', label: 'Подписки' },
  { to: '/calendar', label: 'Календарь' },
  { to: '/stats', label: 'Статистика' },
  { to: '/profile', label: 'Профиль' },
  { to: '/settings', label: 'Настройки' },
];

export function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell mx-auto grid min-h-screen max-w-7xl gap-6 px-4 py-4 lg:grid-cols-[240px_1fr] lg:px-6 lg:py-6">
      <aside className="panel hidden h-fit p-5 lg:sticky lg:top-6 lg:block">
        <div className="mb-8">
          <div className="display text-2xl tracking-tight text-[var(--color-brand)]">SubWise</div>
          <p className="mt-1 text-sm text-[var(--color-muted)]">Контроль подписок</p>
        </div>
        <nav className="flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[var(--color-brand)] text-white'
                    : 'text-[var(--color-muted)] hover:bg-[#e8f2ef] hover:text-[var(--color-ink)]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-8 border-t border-[var(--color-line)] pt-4">
          <div className="mb-3 text-sm font-semibold">{user?.displayName}</div>
          <button className="btn btn-secondary w-full" type="button" onClick={() => logout.mutate()}>
            Выйти
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="panel mb-4 flex items-center justify-between gap-3 px-4 py-3 lg:hidden">
          <div>
            <div className="display text-xl text-[var(--color-brand)]">SubWise</div>
            <div className="text-xs text-[var(--color-muted)]">{user?.displayName}</div>
          </div>
          <button className="btn btn-secondary" type="button" onClick={() => logout.mutate()}>
            Выйти
          </button>
        </header>
        <Outlet />
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 gap-1 border-t border-[var(--color-line)] bg-white/95 px-2 py-2 backdrop-blur lg:hidden">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `rounded-xl px-2 py-2 text-center text-[11px] font-bold ${
                isActive ? 'bg-[var(--color-brand)] text-white' : 'text-[var(--color-muted)]'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="h-20 lg:hidden" />
    </div>
  );
}
