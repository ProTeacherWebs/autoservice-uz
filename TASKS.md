# TASKS — План поэтапной реализации Vektor Auto

> Правило сопровождения: после каждого крупного этапа обновлять чекбоксы в `TASKS.md`, фиксировать ключевые факты в `SESSION_NOTES.md`, прогонять `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`, делать `git commit` и `git push origin main`. При приближении объема сессии к 200k токенов — сохранить важное в `SESSION_NOTES.md` и выполнить `/compact`.

---

## Этап 1 — Инициализация проекта, локальные скиллы, документация и GitHub
- [x] Создать Next.js 16 проект в отдельной папке `D:\Миша\17-00\autoservice`
- [x] Установить фронтенд-зависимости (`motion`, `@phosphor-icons/react`, `simple-icons`, `clsx`, `tailwind-merge`, `zod`) и добавить скрипт `typecheck`
- [x] Локально подключить скиллы `unslop`, `frontend-design`, `design-taste-frontend` (`tasteskill.dev`) в `.agents/skills/`
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `SESSION_NOTES.md`
- [x] Прогнать `lint`, `typecheck`, `build` и загрузить Stage 1 в GitHub (`main`)

## Этап 2 — Визуальная часть сайта (референс mygarage.dk), Remotion-видео, Motion и AI-ассистент
- [x] Провести дизайн-интервью (5 вопросов) и зафиксировать дизайн-систему (`DESIGN_SYSTEM.md`: антрацит `#111315`, светлый камень `#EDEBE6`, холодная бронза `#A89060`, шрифты `Oswald` + `Manrope`)
- [x] Сгенерировать региональные сцены и собрать Hero-видео (`hero-tashkent.mp4`, `hero-poster.jpg`) через Remotion + FFmpeg (`video-studio/`)
- [x] Убрать публичные ссылки на `/admin` и `/tma` из `Header` и `Footer` (доступ только по прямым URL)
- [x] Реализовать утилиты форматирования цен в сумах (`UZS`) и телефонов `+998 (XX) XXX-XX-XX` (`src/lib/format.ts`, `src/data/default-content.ts`)
- [x] Собрать секции главной страницы по референсу `mygarage.dk` с анимациями `motion/react`:
  - [x] `Header` (двухуровневый хедер с центральным логотипом, CTA «Записаться на сервис»)
  - [x] `HeroSection` (полноэкранное Hero-видео `hero-tashkent.mp4`, заголовок, 2 кнопки, Scroll-индикатор)
  - [x] `BrandsMarquee` (лента логотипов `simple-icons` с подчеркиванием)
  - [x] `FeaturedServicesCarousel` (карусель пакетов услуг по 4 карточки с ценами в сумах)
  - [x] `EditorialFeatures` (чередующиеся 50/50 editorial-блоки)
  - [x] `ServiceCatalog` (категории + кинетический калькулятор ТО в сумах)
  - [x] `ProcessSection` (4 шага диагностики и ремонта)
  - [x] `ReviewsSection` (отзывы автовладельцев Ташкента)
  - [x] `BookingSection` (антрацитовая underline-форма записи с маской `+998 (XX) XXX-XX-XX`)
  - [x] `Footer` (без публичных ссылок на админку и TMA)
- [x] Реализовать фиксированный снизу справа виджет AI-ассистента (`AiAssistantWidget.tsx`) с редактированием и удалением сообщений + локальные API-обработчики предпросмотра
- [x] Создать скрытые страницы `/admin` и `/tma` (заглушки до этапов 5 и 6)
- [x] Провести анти-слоп и контрастный аудит, прогнать `lint`, `typecheck`, `build`
- [x] Подключить `frontend-atlas` (`GOATED-UI-SKILL`), `lenis`, `@number-flow/react` и внедрить интерактивные механики (магнитные CTA, контроллер сцен видео, 3D-блик карточек, одометр UZS, выбор класса авто, интерактивный регламент)
- [x] Обновить `TASKS.md` после визуальной части, сделать коммит и пуш в GitHub

## Этап 3 — Подключение базы данных Neon через CLI и Drizzle ORM
- [x] Авторизоваться в Neon CLI (`neon.cmd login --profile DEFAULT`) и создать проект Neon через CLI
- [x] Получить `DATABASE_URL` и записать в `.env.local` (шаблон `.env.example` готов)
- [x] Установить `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`, `dotenv`, `tsx` и добавить `.env.example`
- [x] Создать `src/db/schema.ts`, `src/db/index.ts`, `src/db/queries.ts`, `drizzle.config.ts`
- [x] Написать идемпотентный сид `src/db/seed.ts` (контент сайта, услуги в сумах, стартовая база Q&A)
- [x] Выполнить `npm.cmd run db:push` и `npm.cmd run db:seed` после получения `DATABASE_URL`
- [x] Подключить главную страницу и `/api/health`, `/api/content`, `/api/services`, `/api/feedback` к Neon
- [x] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 4 — Серверная логика AI-ассистента (Gemini 3.1 Flash-Lite / Groq + БД Q&A)
- [x] Установить `@google/genai` и `groq-sdk`, настроить `GEMINI_API_KEY` / `GROQ_API_KEY`
- [x] Реализовать `src/lib/ai.ts`: приоритетный поиск ответа в `qa_entries` (админские ответы в приоритете), при отсутствии ответа запрос к `gemini-3.1-flash-lite` (или Groq fallback) с контекстом услуг и цен в UZS и запись нового вопроса/ответа в `qa_entries`
- [x] Перевести `/api/chat` и `/api/chat/messages/[id]` на Neon (`chat_sessions`, `chat_messages`) с полноценным редактированием (`PATCH`) и удалением (`DELETE`) сообщений
- [x] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 5 — Админ-панель (`/admin`)
- [x] Установить `jose`, реализовать JWT-авторизацию админа (`httpOnly` cookie + `timingSafeEqual`)
- [x] Реализовать API для админки: контент, услуги (UZS), база Q&A, сообщения чата, заявки обратной связи
- [x] Реализовать UI админ-панели (`/admin`) с редактированием контента сайта, прайса, Q&A (включая ответы, добавленные ИИ), удалением/редактированием сообщений и сменой статусов заявок
- [x] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 6 — Telegram Mini App (`/tma`) и интеграция с Telegram-ботом
- [x] Подключить Telegram WebApp SDK и создать полноценный интерфейс `/tma` (прайс в UZS, запись на сервис, AI-ассистент)
- [x] Реализовать серверную валидацию `initData` (`/api/telegram/verify`)
- [x] Подключить отправку всех заявок обратной связи (с сайта и из Mini App) одновременно в Neon (админ-панель) и в Telegram-бота
- [x] Реализовать `/api/telegram/webhook` с кнопкой запуска Mini App
- [x] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 7 — Финальное тестирование (Playwright E2E, линтеры, сборка)
- [ ] Установить `@playwright/test` и настроить `playwright.config.ts`
- [ ] Написать E2E-тесты: витрина и калькулятор UZS, маска телефона `+998`, AI-ассистент (БД -> LLM fallback -> редактирование -> удаление сообщения), обратная связь, вход и CRUD в `/admin`, работа `/tma`
- [ ] Прогнать `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` и все тесты Playwright
- [ ] Финально обновить `TASKS.md` и `SESSION_NOTES.md`, сделать коммит и пуш в GitHub
