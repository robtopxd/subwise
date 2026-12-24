import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="panel max-w-lg p-8 text-center">
        <div className="display text-6xl text-[var(--color-brand)]">404</div>
        <h1 className="display mt-3 text-3xl">Страница не найдена</h1>
        <p className="mt-2 text-[var(--color-muted)]">
          Такой маршрут не существует. Вернитесь на главную или к списку подписок.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="btn btn-primary">
            На главную
          </Link>
          <Link to="/subscriptions" className="btn btn-secondary">
            К подпискам
          </Link>
        </div>
      </div>
    </div>
  );
}
