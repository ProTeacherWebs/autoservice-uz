# TASKS — План поэтапной реализации Vektor Auto

> Правило сопровождения: после каждого крупного этапа обновлять чекбоксы в `TASKS.md`, фиксировать ключевые факты в `SESSION_NOTES.md`, прогонять `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build`, делать `git commit` и `git push origin main`. При приближении объема сессии к 200k токенов — сохранить важное в `SESSION_NOTES.md` и выполнить `/compact`.

---

## Этап 1 — Инициализация проекта, локальные скиллы, документация и GitHub
- [x] Создать Next.js 16 проект в отдельной папке `D:\Миша\17-00\autoservice`
- [x] Установить фронтенд-зависимости (`motion`, `@phosphor-icons/react`, `simple-icons`, `clsx`, `tailwind-merge`, `zod`) и добавить скрипт `typecheck`
- [x] Локально подключить скиллы `unslop`, `frontend-design`, `design-taste-frontend` (`tasteskill.dev`) в `.agents/skills/`
- [x] Создать `PRD.md`, `SPEC.md`, `TASKS.md`, `SESSION_NOTES.md`
- [ ] Прогнать `lint`, `typecheck`, `build` и загрузить Stage 1 в GitHub (`main`)

## Этап 2 — Визуальная часть сайта, анимации Motion и интерфейс AI-ассистента
- [ ] Сгенерировать 3 фотореалистичных изображения автосервиса в `public/images/` (`hero-garage.png`, `diagnostics.png`, `engine-service.png`)
- [ ] Настроить шрифты `Manrope` + `JetBrains Mono` и темную палитру (`#0D0F12`, `#F97316`) в `layout.tsx` и `globals.css`
- [ ] Реализовать утилиты форматирования цен в сумах (`UZS`) и телефонов `+998 (XX) XXX-XX-XX` (`src/lib/format.ts`, `src/data/default-content.ts`)
- [ ] Собрать секции главной страницы с анимациями `motion/react`:
  - [ ] `Header` (навигация в одну строку, CTA «Записаться на сервис»)
  - [ ] `HeroSection` (асимметричный split-экран с параллаксом)
  - [ ] `BrandsMarquee` (единая лента логотипов `simple-icons`)
  - [ ] `CapabilitiesBento` (асимметричная bento-сетка с фото техцентра)
  - [ ] `ServiceCatalog` (категории + живой калькулятор ТО в сумах)
  - [ ] `ProcessSection` (4 шага диагностики и ремонта)
  - [ ] `ReviewsSection` (отзывы автовладельцев Ташкента)
  - [ ] `BookingSection` (форма записи с маской `+998 (XX) XXX-XX-XX` и валидацией)
  - [ ] `Footer`
- [ ] Реализовать фиксированный снизу справа виджет AI-ассистента (`AiAssistantWidget.tsx`) с редактированием и удалением сообщений + локальные API-обработчики предпросмотра
- [ ] Создать базовые страницы `/admin` и `/tma` (заглушки до этапов 5 и 6)
- [ ] Провести анти-слоп и контрастный аудит, прогнать `lint`, `typecheck`, `build`
- [ ] Обновить `TASKS.md` после визуальной части, сделать коммит и пуш в GitHub

## Этап 3 — Подключение базы данных Neon через CLI и Drizzle ORM
- [ ] Авторизоваться в Neon CLI (`neon.cmd login --profile DEFAULT`) и создать проект Neon через CLI
- [ ] Получить `DATABASE_URL` и записать в `.env.local` и `.env.example`
- [ ] Установить `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`, `dotenv`, `tsx`
- [ ] Создать `src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts` и выполнить миграцию схемы в Neon
- [ ] Написать и выполнить `src/db/seed.ts` (контент сайта, услуги в сумах, стартовая база Q&A)
- [ ] Подключить главную страницу и `/api/content`, `/api/services`, `/api/feedback` к Neon
- [ ] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 4 — Серверная логика AI-ассистента (Gemini 3.1 Flash-Lite / Groq + БД Q&A)
- [ ] Установить `@google/genai` и `groq-sdk`, настроить `GEMINI_API_KEY` / `GROQ_API_KEY`
- [ ] Реализовать `src/lib/ai.ts`: приоритетный поиск ответа в `qa_entries` (админские ответы в приоритете), при отсутствии ответа запрос к `gemini-3.1-flash-lite` (или Groq fallback) с контекстом услуг и цен в UZS и запись нового вопроса/ответа в `qa_entries`
- [ ] Перевести `/api/chat` и `/api/chat/messages/[id]` на Neon (`chat_sessions`, `chat_messages`) с полноценным редактированием (`PATCH`) и удалением (`DELETE`) сообщений
- [ ] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 5 — Админ-панель (`/admin`)
- [ ] Установить `jose` и `bcryptjs`, реализовать JWT-авторизацию админа (`httpOnly` cookie)
- [ ] Реализовать API для админки: контент, услуги (UZS), база Q&A, сообщения чата, заявки обратной связи
- [ ] Реализовать UI админ-панели (`/admin`) с редактированием контента сайта, прайса, Q&A (включая ответы, добавленные ИИ), удалением/редактированием сообщений и сменой статусов заявок
- [ ] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 6 — Telegram Mini App (`/tma`) и интеграция с Telegram-ботом
- [ ] Подключить Telegram WebApp SDK и создать полноценный интерфейс `/tma` (прайс в UZS, запись на сервис, AI-ассистент)
- [ ] Реализовать серверную валидацию `initData` (`/api/telegram/verify`)
- [ ] Подключить отправку всех заявок обратной связи (с сайта и из Mini App) одновременно в Neon (админ-панель) и в Telegram-бота
- [ ] Реализовать `/api/telegram/webhook` с кнопкой запуска Mini App
- [ ] Прогнать `lint`, `typecheck`, `build`, сделать коммит и пуш в GitHub

## Этап 7 — Финальное тестирование (Playwright E2E, линтеры, сборка)
- [ ] Установить `@playwright/test` и настроить `playwright.config.ts`
- [ ] Написать E2E-тесты: витрина и калькулятор UZS, маска телефона `+998`, AI-ассистент (БД -> LLM fallback -> редактирование -> удаление сообщения), обратная связь, вход и CRUD в `/admin`, работа `/tma`
- [ ] Прогнать `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` и все тесты Playwright
- [ ] Финально обновить `TASKS.md` и `SESSION_NOTES.md`, сделать коммит и пуш в GitHub
