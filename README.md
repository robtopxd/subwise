# SubWise

Веб-приложение для учёта личных подписок и контроля регулярных платежей.

Тема курсовой: **Разработка веб-приложения для учёта личных подписок и контроля регулярных платежей**.

## Стек

- Клиент: Vite, React, TypeScript, Tailwind CSS, react-router-dom, TanStack Query, Zustand, Recharts
- Сервер: Node.js, Express, Prisma, PostgreSQL
- Инфра: Docker Compose, GitHub Actions

## Страницы

`/`, `/subscriptions`, `/subscriptions/:id`, `/subscriptions/new`, `/calendar`, `/stats`, `/profile`, `/settings`, `/login`, `/register`, `/404`

## Быстрый старт

Требуется Node.js 20+.

```powershell
npm install
Copy-Item server\.env.example server\.env
docker compose -p subwise up -d db
npm run prisma:generate -w server
npm run prisma:migrate -w server -- --name init
npm run prisma:seed -w server
npm run dev
```

- Клиент: http://localhost:5173
- API: http://localhost:3000/api/health
- Демо-аккаунт: `demo` / `demo1234`

## Скрипты

| Команда | Назначение |
| --- | --- |
| `npm run dev` | клиент + сервер |
| `npm run build` | production-сборка |
| `npm run typecheck` | проверка TypeScript |
| `npm test` | unit-тесты billing |
| `npm run analyze` | визуализация бандла |

## Документация

- `docs/TZ.md` — техническое задание
- `docs/screens.md` — экраны и маршруты
- `docs/metrics.md` — журнал метрик производительности

## Docker

```powershell
docker compose -p subwise up --build
```

Клиент: http://localhost:8080  
API: http://localhost:3000  
PostgreSQL с хоста: localhost:5434
