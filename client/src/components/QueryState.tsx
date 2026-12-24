interface Props {
  isLoading?: boolean;
  isError?: boolean;
  isEmpty?: boolean;
  error?: Error | null;
  loadingText?: string;
  emptyTitle?: string;
  emptyText?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}

export function QueryState({
  isLoading,
  isError,
  isEmpty,
  error,
  loadingText = 'Загрузка…',
  emptyTitle = 'Пока пусто',
  emptyText = 'Добавьте первую запись, чтобы увидеть данные.',
  onRetry,
  children,
}: Props) {
  if (isLoading) {
    return (
      <div className="panel p-8 text-center text-[var(--color-muted)] rise">
        <div className="mx-auto mb-3 h-10 w-10 animate-pulse rounded-full bg-[var(--color-brand)]/20" />
        {loadingText}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="panel p-8 text-center rise">
        <h3 className="display mb-2 text-xl">Не удалось загрузить данные</h3>
        <p className="mb-4 text-[var(--color-muted)]">{error?.message || 'Попробуйте ещё раз'}</p>
        {onRetry && (
          <button className="btn btn-secondary" onClick={onRetry} type="button">
            Повторить
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="panel p-8 text-center rise">
        <h3 className="display mb-2 text-xl">{emptyTitle}</h3>
        <p className="text-[var(--color-muted)]">{emptyText}</p>
      </div>
    );
  }

  return <>{children}</>;
}
