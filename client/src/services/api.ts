import type {
  CalendarResponse,
  CategoryStat,
  Kpi,
  Paginated,
  Subscription,
  User,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data as T;
}

export const api = {
  health: () => request<{ ok: boolean }>('/health'),
  me: () => request<User>('/auth/me'),
  login: (body: { username: string; password: string }) =>
    request<User>('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: { username: string; password: string; displayName: string }) =>
    request<User>('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  updateProfile: (body: Partial<User>) =>
    request<User>('/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  deleteAccount: () =>
    request<{ ok: boolean }>('/users/me', {
      method: 'DELETE',
      body: JSON.stringify({ confirm: 'подтверждаю' }),
    }),
  subscriptions: (params: URLSearchParams) =>
    request<Paginated<Subscription>>(`/subscriptions?${params}`),
  subscription: (id: string) => request<Subscription>(`/subscriptions/${id}`),
  createSubscription: (body: unknown) =>
    request<Subscription>('/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
  updateSubscription: (id: string, body: unknown) =>
    request<Subscription>(`/subscriptions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  deleteSubscription: (id: string) =>
    request<{ ok: boolean }>(`/subscriptions/${id}`, { method: 'DELETE' }),
  markPaid: (id: string, body?: unknown) =>
    request<{ payment: unknown; nextPayment: string }>(`/subscriptions/${id}/payments`, {
      method: 'POST',
      body: JSON.stringify(body ?? {}),
    }),
  kpi: () => request<Kpi>('/stats/kpi'),
  upcoming: (days = 14) =>
    request<{ items: Subscription[] }>(`/stats/upcoming?days=${days}`),
  categories: () => request<{ items: CategoryStat[] }>('/stats/categories'),
  calendar: (year: number, month: number) =>
    request<CalendarResponse>(`/stats/calendar?year=${year}&month=${month}`),
};
