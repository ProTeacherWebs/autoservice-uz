# SESSION_NOTES — Vektor Auto (Autoservice Tashkent)

## Основные пути и окружение
- Папка проекта: `D:\Миша\17-00\autoservice`
- Репозиторий GitHub: `https://github.com/ProTeacherWebs/autoservice-uz` (ветка `main`)
- Production URL (Vercel): `https://autoservice-psi-blond.vercel.app`
- Локальные скиллы: `.agents/skills/unslop`, `.agents/skills/frontend-design`, `.agents/skills/design-taste-frontend`, `.agents/skills/frontend-atlas` (`GOATED-UI-SKILL`)
- Node/NPM: Windows PowerShell требует вызова `npm.cmd`, `npx.cmd`, `neon.cmd`, `vercel.cmd` (из-за ExecutionPolicy для `.ps1`)

## Принятые архитектурные решения
- Next.js 16 App Router + TypeScript + Tailwind v4 + `motion/react` + `lenis` + `@number-flow/react` + `@phosphor-icons/react` + `simple-icons`.
- Локализация: Узбекистан (Ташкент), цены в UZS (`сум`), телефоны `+998 (XX) XXX-XX-XX`.
- Цветовая система (`DESIGN_SYSTEM.md`): антрацит (`#111315`, `#181B1F`), светлый камень (`#EDEBE6`, `#F7F5F0`), холодная бронза (`#A89060`, `#C5AE7E`, `#7D673B`), шрифты `Oswald` + `Manrope` + `JetBrains Mono`.
- БД: Neon PostgreSQL через `neon.cmd` + Drizzle ORM (Этап 3).
- AI-ассистент: Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) с fallback на Groq + приоритетная выдача и автопополнение в таблице `qa_entries` (Этап 4).

## Журнал прогресса
- **2026-12-02 (Этап 1):** Инициализирован проект Next.js 16 в `D:\Миша\17-00\autoservice`, подключены локально скиллы `unslop`, `frontend-design`, `design-taste-frontend`, созданы `PRD.md`, `SPEC.md`, `TASKS.md`, загружен репозиторий `https://github.com/ProTeacherWebs/autoservice-uz`.
- **2026-12-02 (Этап 2):** Сгенерированы 3 изображения (`hero-garage.jpg`, `diagnostics.jpg`, `engine-service.jpg`), реализована полная визуальная витрина с Motion-анимациями, калькулятором ТО в сумах, формой `+998 (XX) XXX-XX-XX`, фиксированным AI-ассистентом с редактированием/удалением сообщений, обновлен `TASKS.md`, пройдены `lint`, `typecheck`, `build`.
- **2026-12-02 (Редизайн mygarage.dk + Remotion):** Проведён опрос по дизайн-системе (`DESIGN_SYSTEM.md`), сгенерированы сцены региона (`scene-1..5.jpg`), настроена студия `video-studio/` (Remotion + `ffmpeg-static`) и отрендерено видео `public/videos/hero-tashkent.mp4` (12.5 сек). Полностью переработан сайт под референс `mygarage.dk` (антрацит `#111315`, светлый камень `#EDEBE6`, холодная бронза `#A89060`, `Oswald` + `Manrope`), убраны ссылки `/admin` и `/tma` из публичного интерфейса, пройдены `lint`, `typecheck`, `build`.
- **2026-12-02 (GOATED-UI-SKILL / frontend-atlas):** Подключен локально скилл `frontend-atlas`, добавлены `lenis` и `@number-flow/react`, внедрены полоса прогресса скролла, магнитные CTA, интерактивный контроллер сцен Hero-видео, 3D-наклон + блик карточек витрины, `clip-path` раскрытие фото, живой одометр цен в сумах, переключатель класса авто, раскрывающиеся шаги регламента и копирование номера `+998`.
- **2026-12-02 (Этап 3 — код БД готов):** Установлены `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`, `dotenv`, `tsx`, описана схема 6 таблиц (`src/db/schema.ts`), клиент Neon (`src/db/index.ts`), запросы (`src/db/queries.ts`), сид (`src/db/seed.ts`), `.env.example`, `drizzle.config.ts`, подключены `/api/health`, `/api/content`, `/api/services`, `/api/feedback` и `src/app/page.tsx` (`<Suspense>` + `connection()`). Пройдены `lint`, `typecheck`, `build`.
- **2026-12-05 (Этап 3 завершён в Neon):** Привязан профиль Neon CLI, через CLI создан проект `vektor-auto-uz` (`dawn-dream-64700687`, регион `aws-eu-central-1`, организация `justFront`), прописан `.env.local`, выполнены `drizzle-kit push` и `npm.cmd run db:seed` (контент, 14 услуг в сумах, стартовые Q&A).
- **2026-12-05 (Этап 4 завершён):** Установлены `@google/genai` и `groq-sdk`, реализован `src/lib/ai.ts` (приоритетный поиск по `qa_entries` с фильтрацией стоп-слов + генерация через `gemini-3.1-flash-lite` / Groq с контекстом прайса в сумах и автосохранением новых пар в `qa_entries`), переведены `/api/chat` и `/api/chat/messages/[id]` на Neon (`chat_sessions`, `chat_messages`, `PATCH` с перегенерацией, `DELETE`). Проверены на живой БД и пройдены `lint`, `typecheck`, `build`.
- **2026-12-05 (Этап 5 завершён):** Установлен `jose`, реализована JWT-авторизация (`/api/admin/auth/*`), 9 защищённых CRUD-маршрутов для контента, услуг (UZS), Q&A, сообщений и заявок, а также модульный UI админки `/admin` (скрытый маршрут). Пройдены `lint`, `typecheck`, `build` и live smoke-тест всех эндпоинтов админки.
- **2026-12-05 (Этап 6 завершён):** Реализован `src/lib/telegram.ts` (HMAC-SHA256 проверка `initData`, отправка заявок боту в HTML-формате, обработка `/start`), маршруты `/api/telegram/verify` и `/api/telegram/webhook`, интеграция `/api/feedback` с Telegram и БД Neon, а также мобильный Telegram Mini App `/tma` (3 вкладки: Услуги в UZS, Запись `+998`, AI-ассистент). Пройдены `lint`, `typecheck`, `build` и smoke-тест.
- **2026-12-05 (Этап 7 завершён):** Установлен `@playwright/test`, создан `playwright.config.ts` и `e2e/autoservice.spec.ts`. Все 5 E2E-тестов пройдены успешно (`5 passed`), финальные `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd run build` без ошибок. Все этапы `TASKS.md` завершены и загружены в GitHub.
