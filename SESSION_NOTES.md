# SESSION_NOTES — Vektor Auto (Autoservice Tashkent)

## Основные пути и окружение
- Папка проекта: `D:\Миша\17-00\autoservice`
- Репозиторий GitHub: `https://github.com/ProTeacherWebs/autoservice-uz` (ветка `main`)
- Локальные скиллы: `.agents/skills/unslop`, `.agents/skills/frontend-design`, `.agents/skills/design-taste-frontend`
- Node/NPM: Windows PowerShell требует вызова `npm.cmd`, `npx.cmd`, `neon.cmd` (из-за ExecutionPolicy для `.ps1`)

## Принятые архитектурные решения
- Next.js 16 App Router + TypeScript + Tailwind v4 + `motion/react` + `@phosphor-icons/react` + `simple-icons`.
- Локализация: Узбекистан (Ташкент), цены в UZS (`сум`), телефоны `+998 (XX) XXX-XX-XX`.
- Цветовая система: темная инженерная тема (`#0D0F12`, `#151920`, `#1C222B`, `#F3F5F7`, `#9AA4B2`, акцент `#F97316`), шрифты `Manrope` + `JetBrains Mono`.
- БД: Neon PostgreSQL через `neon.cmd` + Drizzle ORM (Этап 3).
- AI-ассистент: Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) с fallback на Groq + приоритетная выдача и автопополнение в таблице `qa_entries` (Этап 4).

## Журнал прогресса
- **2026-12-02 (Этап 1):** Инициализирован проект Next.js 16 в `D:\Миша\17-00\autoservice`, подключены локально скиллы `unslop`, `frontend-design`, `design-taste-frontend`, созданы `PRD.md`, `SPEC.md`, `TASKS.md`, загружен репозиторий `https://github.com/ProTeacherWebs/autoservice-uz`.
- **2026-12-02 (Этап 2):** Сгенерированы 3 изображения (`hero-garage.jpg`, `diagnostics.jpg`, `engine-service.jpg`), реализована полная визуальная витрина с Motion-анимациями, калькулятором ТО в сумах, формой `+998 (XX) XXX-XX-XX`, фиксированным AI-ассистентом с редактированием/удалением сообщений, обновлен `TASKS.md`, пройдены `lint`, `typecheck`, `build`.
- **2026-12-02 (Редизайн mygarage.dk + Remotion):** Проведён опрос по дизайн-системе (`DESIGN_SYSTEM.md`), сгенерированы сцены региона (`scene-1..5.jpg`), настроена студия `video-studio/` (Remotion + `ffmpeg-static`) и отрендерено видео `public/videos/hero-tashkent.mp4` (12.5 сек). Полностью переработан сайт под референс `mygarage.dk` (антрацит `#111315`, светлый камень `#EDEBE6`, холодная бронза `#A89060`, `Oswald` + `Manrope`), убраны ссылки `/admin` и `/tma` из публичного интерфейса, пройдены `lint`, `typecheck`, `build`. Следующий шаг: Этап 3 (Neon PostgreSQL через `neon.cmd`).
