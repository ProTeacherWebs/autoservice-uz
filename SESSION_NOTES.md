# SESSION_NOTES — Vektor Auto (Autoservice Tashkent)

## Основные пути и окружение
- Папка проекта: `D:\Миша\17-00\autoservice`
- Локальные скиллы: `.agents/skills/unslop`, `.agents/skills/frontend-design`, `.agents/skills/design-taste-frontend`
- Node/NPM: Windows PowerShell требует вызова `npm.cmd`, `npx.cmd`, `neon.cmd` (из-за ExecutionPolicy для `.ps1`)

## Принятые архитектурные решения
- Next.js 16 App Router + TypeScript + Tailwind v4 + `motion/react` + `@phosphor-icons/react` + `simple-icons`.
- Локализация: Узбекистан (Ташкент), цены в UZS (`сум`), телефоны `+998 (XX) XXX-XX-XX`.
- Цветовая система: темная инженерная тема (`#0D0F12`, `#151920`, `#1C222B`, `#F3F5F7`, `#9AA4B2`, акцент `#F97316`), шрифты `Manrope` + `JetBrains Mono`.
- БД: Neon PostgreSQL через `neon.cmd` + Drizzle ORM (Этап 3).
- AI-ассистент: Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) с fallback на Groq + приоритетная выдача и автопополнение в таблице `qa_entries` (Этап 4).

## Журнал прогресса
- **2026-12-02:** Инициализирован проект Next.js 16 в `D:\Миша\17-00\autoservice`, подключены локально скиллы `unslop`, `frontend-design`, `design-taste-frontend`, созданы `PRD.md`, `SPEC.md`, `TASKS.md`.
