# Учебная платформа: магазин, облачный API и автотесты

С 14.12.2026 лаборатории (`labs.html`), страниц требований (`docs.html`), тестовых данных (`testdata.html`) и релизов (`releases.html`) нет. Остались магазин qala coffe и выбор версии 1.0 / 1.5 / 2.0 в меню «qala coffe» портала. Требования версии открываются панелью «Как должно быть» в самом магазине: `menu.html?req=1&version=1.5`.

## Один магазин на весь портал

Магазин один: по ссылке с пары и по кнопке «qala coffe» в верхней панели открывается одно и то же. Если студент вошёл в профиль на странице «Мои данные в API» (`api-state.html`, ключ `qc_api_profile`), `js/shop-api.js` включает режим API на всех страницах магазина версии 1.5:

- корзина, заказы и изменения товаров читаются с сервера студента (`GET /site`) и пишутся туда же (`PUT /site/cart`, `/site/orders`) через QAVersions (`window.__qaApiStore`);
- правила `texts` и `images` с сервера меняют любые слова и картинки магазина;
- WebSocket `/live` обновляет магазин сразу после запроса из Bruno, без опроса сервера.

Пара (10–13) хранится в `qc_api_pair`: её ставит ссылка `?api=<пара>` или выбор в тёмной полосе магазина. В версиях 1.0 и 2.0 полоса предлагает перейти на 1.5. Выход из профиля выключает режим API.

## Облачный API

`cloud-api/` — Cloudflare Worker с Durable Objects: `https://qala-api.lilguntrap.workers.dev`. Данные студента: `[p<пара>/]1.5/v<вариант>-<имя>`. Профили: `/account/register|login|me`, ключ `X-Api-Key`. `js/labs/store.js` — общий код контракта для сервера и для сети магазина 2.0 (`api-worker.js`).

Контракт: `GET /products`, `GET/PATCH /products/:id`, `GET/DELETE /cart`, `POST /cart/items`, `PATCH/DELETE /cart/items/:id`, `GET /orders`, `POST /session/reset`, плюс `/site` для магазина. Инструкция с кодами и ограничениями — в базе знаний `#api-client`.

## Автотесты

Пары 14–17: локальный проект Playwright на компьютере студента. Установщик `files/qala-setup.bat` ставит Node.js, VS Code и Playwright и кладёт проект в «Документы» → `qala-autotests` (исходник — `autotests-kit/`). Папка `server/` — прежний удалённый запуск Playwright для лаборатории; сайт к нему больше не подключается.

## Проверки

```text
node --test tests/*.test.cjs
npm test --prefix server
npm run test:integration --prefix server
```

Материалы ментора находятся вне Git-репозитория и не попадают на GitHub Pages. В исходниках уроков и документации нет готового списка причин учебных багов.

## Ноутбук и Discord

Бот в Cloudflare принимает подписанные Discord Interactions, проверяет guild и ID ментора, передаёт в Durable Object только намерение start/stop. Локальный агент делает исходящие HTTPS poll-запросы с отдельным ключом и запускает только фиксированные Node runner и cloudflared. Открытого порта управления нет. Студенческие задания по-прежнему исполняются интерпретатором разрешённых Playwright-команд, а не eval. Подробности в `server/LAPTOP.md`.
