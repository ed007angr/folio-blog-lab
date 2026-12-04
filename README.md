# Folio

Редакционная блоговая платформа на **Vue 3**, **Vite** и **Node.js / Express + MongoDB** (лабораторные работы № 21, № 23, № 28, № 29, № 30, № 32). Корневое Vue-приложение использует `vue-router`, `bootstrap-vue-next` (Bootstrap 5) и `d3`.

Приложение Angular той же темы лежит отдельно в каталоге `my-app`, React — в `react-app`, Nuxt — в `nuxt-app`, серверная часть — в `api`.

## Требования

- **Node.js** (рекомендуется LTS / v20+) и **npm**
- **MongoDB** (локальная служба на `mongodb://127.0.0.1:27017` для работы бэкенда `api/`)

## Запуск серверной части (`api/`)

REST API статей, комментариев и аналитики находится в каталоге `api` (Express, Mongoose, MongoDB). Перед запуском убедитесь, что локальная служба MongoDB запущена.

```bash
cd api
npm install
copy .env.example .env
npm run seed
npm run dev
```

На macOS/Linux вместо `copy .env.example .env` используйте `cp .env.example .env`. По умолчанию сервер читает `PORT=4000` и `MONGODB_URI=mongodb://127.0.0.1:27017/folio` из `api/.env` и запускается на `http://localhost:4000`.

- `npm run seed` — идемпотентно заполняет коллекцию статей в базе `folio` демонстрационными публикациями.
- `npm run dev` — запуск в режиме разработки (`nodemon src/server.js`).
- `npm start` — запуск без `nodemon` (`node src/server.js`).

Основные эндпоинты API:

| Метод | URL | Назначение |
| --- | --- | --- |
| GET | `/api/health` | проверка состояния сервера |
| GET | `/api/articles` | список статей |
| GET | `/api/articles/:id` | получение статьи с комментариями |
| POST | `/api/articles` | создание статьи |
| PUT | `/api/articles/:id` | обновление статьи |
| DELETE | `/api/articles/:id` | удаление статьи |
| POST | `/api/articles/:id/like` | увеличение счётчика лайков |
| POST | `/api/articles/:id/comments` | добавление комментария (`{ author, text }`) |
| GET | `/api/analytics/top-articles` | агрегация MongoDB (`aggregate`) топ-статей по лайкам и рейтингу |

Подробности — в [`api/README.md`](api/README.md).

## Запуск клиентской части (`src/`)

Из корня репозитория:

```bash
npm install
npm run dev
```

Vite запускает приложение на `http://localhost:5173` и проксирует запросы `/api/*` на `http://localhost:4000` (в `dev` и `preview`).

Основные маршруты клиентского приложения:

- `/` — главная лента публикаций (`ArticleList`, `ArticleCard`, `LikeButton`)
- `/articles/:id` — страница статьи (`ArticleDetailView`, кнопка лайка и форма комментирования `CommentSection`)
- `/stats` — страница «Статистика» (`StatsView`, интерактивная горизонтальная столбчатая диаграмма на **D3.js** по данным `/api/analytics/top-articles`)

Сборка production-бандла и локальный предпросмотр:

```bash
npm run build
npm run preview
```

## Тестирование (лабораторная № 29)

### Unit-тесты (Jest + `@vue/test-utils`)

Запуск модульных тестов из корня репозитория:

```bash
npm run test:unit
```

Тесты расположены в `tests/unit/`:

- `formatDate.spec.js` — проверка форматирования относительного времени (`"just now"`, `"2 hours ago"`, дни, даты UTC) и невалидных значений;
- `LikeButton.spec.js` — проверка начального счётчика, доступных атрибутов (`aria-pressed`, `aria-label`), увеличения на 1 и события `like` при клике;
- `CommentSection.spec.js` — проверка пустого состояния, валидации пустого ввода, отправки формы и очистки поля комментария;
- `ArticleDetailView.spec.js` — проверка загрузки статьи, отправки комментария, лайка и обработки ошибок с мокированием `src/services/api.js` через `jest.mock()`.

### E2E-тесты (Playwright)

При первом запуске установите браузер Chromium для Playwright:

```bash
npx playwright install chromium
```

Запуск сквозного теста из корня репозитория:

```bash
npm run test:e2e
```

Playwright автоматически поднимает Vite dev-сервер на `http://127.0.0.1:4174` и выполняет сценарий `tests/e2e/commenting.spec.js` («Комментирование статьи»): переход с `/` на страницу статьи, ввод автора и текста комментария, нажатие кнопки «Отправить» и проверка появления нового комментария в списке под статьёй. Сетевые запросы `/api/**` перехватываются и мокируются через `page.route()`, поэтому запущенный бэкенд и MongoDB для E2E-прогона не требуются. HTML-отчёт сохраняется в `playwright-report/`.

## Другие лабораторные в репозитории

### Angular

Лабораторная на Angular находится в `my-app`:

```bash
cd my-app
npm install
npm start
```

Приложение откроется по адресу `http://localhost:4200`.

### React

Лабораторная № 22 лежит в каталоге `react-app`: блог Folio с фильтром тегов на Redux Toolkit.

```bash
cd react-app
npm install
npm run dev
```

### Nuxt

Лабораторная № 25 лежит в каталоге `nuxt-app` (подробности — в [`nuxt-app/README.md`](nuxt-app/README.md)).

```bash
cd nuxt-app
npm install --legacy-peer-deps
npm run build
npm run start
```

Приложение откроется по адресу `http://localhost:3000`.

### Лабораторная № 23 — Bootstrap

Корневое Vue-приложение стилизовано с помощью **bootstrap-vue-next** (Bootstrap 5), подключённого в `src/main.js` через `createBootstrap()`. Лента статей построена на сетке `BContainer`, `BRow`, `BCol`, а элементы интерфейса используют `BButton`, `BCard` и `BFormTextarea`.

## Отчёты

- PDF лабораторной № 21: [`report-lab21/explanatory_note.pdf`](report-lab21/explanatory_note.pdf)
- PDF лабораторной № 22: [`report-lab22/explanatory_note.pdf`](report-lab22/explanatory_note.pdf)
- PDF лабораторной № 23: [`report-lab23/explanatory_note.pdf`](report-lab23/explanatory_note.pdf)
- PDF лабораторной № 25: [`report-lab25/explanatory_note.pdf`](report-lab25/explanatory_note.pdf)
- PDF лабораторной № 28: [`report-lab28/explanatory_note.pdf`](report-lab28/explanatory_note.pdf)

## Репозиторий

https://github.com/ed007angr/folio-blog-lab
