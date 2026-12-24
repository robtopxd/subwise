# Журнал метрик SubWise

Заполняйте таблицу по мере развития проекта (Lighthouse в Chrome DevTools, `npm run analyze`).

| Этап | Дата | Main bundle (KB gzip) | FCP (ms) | LCP (ms) | Заметные ре-рендеры | Комментарий |
| --- | --- | --- | --- | --- | --- | --- |
| Каркас Vite | 2026-12-06 | ~50 | — | — | — | Стартовый шаблон |
| UI без code-splitting | 2026-12-06 | ~244 | не измерялось | не измерялось | Простые карточки | Весь Recharts в одном бандле |
| Fullstack + lazy routes | 2026-12-06 | ~115 (main) | не измерялось | не измерялось | Invalidation после мутаций | Stats chunk ~110 KB gzip отдельно |
| Docker production, Lighthouse | 2026-12-24 | 115.4 | 443 | 909 | После оплаты и сохранения формы Query инвалидирует `kpi`, `upcoming`, `subscriptions`, `calendar` | Desktop, страница `/` после входа `demo`. Stats chunk 109.9 KB gzip |

Цифры FCP/LCP в последней строке — desktop Lighthouse для главной страницы. Остальные экраны ниже.

## Замер 2026-12-24

- Сборка: Docker Compose, nginx на `http://127.0.0.1:8080`, API и PostgreSQL в том же стеке.
- Инструмент: Lighthouse 13.9.1, Chrome 159, категория Performance.
- Desktop: пресет `--preset=desktop`. Mobile: настройки Lighthouse по умолчанию, с сетевым и CPU throttling.
- Вход для закрытых страниц: cookie сессии пользователя `demo`.
- Главный бандл production: `index-DDiNqEaw.js` 361.95 KB, 115.43 KB gzip. CSS 21.25 KB, 5.04 KB gzip. Чанк статистики 398.63 KB, 109.91 KB gzip.

| Страница | Режим | Performance | FCP (ms) | LCP (ms) | TBT (ms) | CLS | Speed Index (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/login` | Desktop | 100 | 456 | 456 | 0 | 0 | 710 |
| `/login` | Mobile | 100 | 1429 | 1429 | 60 | 0 | 1983 |
| `/` | Desktop | 99 | 443 | 909 | 0 | 0 | 462 |
| `/` | Mobile | 83 | 1433 | 4441 | 116 | 0 | 1759 |
| `/stats` | Desktop | 96 | 433 | 1326 | 0 | 0.015 | 850 |
| `/stats` | Mobile | 76 | 1437 | 6426 | 26 | 0 | 2918 |

LCP на `/` — абзац «Следите за ближайшими списаниями…». На `/stats` — подзаголовок «Структура расходов по категориям и KPI». На `/login` — текст под заголовком формы.

На desktop все три страницы укладываются в хороший LCP (до 2500 ms). На mobile LCP главной 4441 ms и статистики 6426 ms выше порога 4000 ms: Lighthouse замедляет сеть и CPU, а `/stats` дополнительно ждёт отдельный чанк Recharts и ответ API.

Render-blocking: CSS Google Fonts и локальный CSS. Оценка экономии Lighthouse — около 280 ms на desktop и 820 ms на mobile. `font-display: swap` уже стоит, шрифты не блокируют отрисовку текста после загрузки CSS.

Повторный замер лучше делать через `127.0.0.1`, не через `localhost`: на этом компьютере Docker публикует порт 8080 на IPv6, и Lighthouse для `http://localhost:8080` завершался ошибкой NO_FCP.

## Как измерять
1. `docker compose -p subwise up -d --build`
2. Открыть `http://127.0.0.1:8080/login`, войти как `demo` / `demo1234`
3. Chrome DevTools → Lighthouse, режим Desktop и Mobile, для `/`, `/login` и `/stats`
4. Либо CLI: `npx lighthouse http://127.0.0.1:8080/login --only-categories=performance --preset=desktop`
5. `npm run build -w client` и `npm run analyze -w client` → открыть `client/stats.html`

`npm run preview -w client` отдаёт только статику и не проксирует `/api`, поэтому для закрытых страниц нужен Docker или `npm run dev`.

## Ожидаемый вывод для отчёта
Сравнить 2–3 этапа: бандл вырос с ~50 KB gzip у каркаса Vite до ~244 KB, когда Recharts был в общем файле, и снизился до ~115 KB gzip у main-чанка после lazy routes. Stats остался отдельным чанком ~110 KB gzip. На текущей production-сборке desktop LCP главной 909 ms, страницы статистики 1326 ms. На mobile узкое место — статистика: LCP 6426 ms из-за throttling, отдельного чанка графиков и запроса API.
