import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

const SubscriptionsPage = lazy(() =>
  import('./pages/SubscriptionsPage').then((m) => ({ default: m.SubscriptionsPage })),
);
const SubscriptionDetailPage = lazy(() =>
  import('./pages/SubscriptionDetailPage').then((m) => ({ default: m.SubscriptionDetailPage })),
);
const SubscriptionFormPage = lazy(() =>
  import('./pages/SubscriptionFormPage').then((m) => ({ default: m.SubscriptionFormPage })),
);
const CalendarPage = lazy(() =>
  import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })),
);
const StatsPage = lazy(() =>
  import('./pages/StatsPage').then((m) => ({ default: m.StatsPage })),
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function LazyPage({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="panel p-8 text-center">Загрузка страницы…</div>}>{children}</Suspense>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route
              path="subscriptions"
              element={
                <LazyPage>
                  <SubscriptionsPage />
                </LazyPage>
              }
            />
            <Route
              path="subscriptions/new"
              element={
                <LazyPage>
                  <SubscriptionFormPage />
                </LazyPage>
              }
            />
            <Route
              path="subscriptions/:id"
              element={
                <LazyPage>
                  <SubscriptionDetailPage />
                </LazyPage>
              }
            />
            <Route
              path="subscriptions/:id/edit"
              element={
                <LazyPage>
                  <SubscriptionFormPage />
                </LazyPage>
              }
            />
            <Route
              path="calendar"
              element={
                <LazyPage>
                  <CalendarPage />
                </LazyPage>
              }
            />
            <Route
              path="stats"
              element={
                <LazyPage>
                  <StatsPage />
                </LazyPage>
              }
            />
            <Route
              path="profile"
              element={
                <LazyPage>
                  <ProfilePage />
                </LazyPage>
              }
            />
            <Route
              path="settings"
              element={
                <LazyPage>
                  <SettingsPage />
                </LazyPage>
              }
            />
          </Route>
        </Route>

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
