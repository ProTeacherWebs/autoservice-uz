# SPEC — Техническая спецификация Vektor Auto

## 1. Технологический стек
- **Фреймворк:** Next.js 16 (App Router, Server Components + isolated Client islands), React 19, TypeScript 5
- **Стилизация:** Tailwind CSS v4 (`@tailwindcss/postcss` / `@tailwindcss/turbopack`)
- **Анимации:** `motion` (`motion/react`)
- **Иконки и логотипы:** `@phosphor-icons/react`, `simple-icons`
- **База данных:** Neon PostgreSQL (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`, `drizzle-kit`)
- **Управление БД:** Neon CLI (`neon.cmd`)
- **AI-провайдеры:** Google GenAI (`@google/genai`, модель `gemini-3.1-flash-lite`) + fallback Groq (`groq-sdk`, модель `llama-3.3-70b-versatile`)
- **Валидация и безопасность:** `zod`, `jose` (HS256 JWT), `bcryptjs`, Node `crypto` (HMAC-SHA256 для Telegram `initData`)
- **Тестирование:** `@playwright/test`

## 2. Структура директорий (целевая)
```text
src/
  app/
    layout.tsx                 # Шрифты Manrope + JetBrains Mono, глобальная темная тема
    globals.css                # Tailwind v4 токены, стили скроллбара и tabular-nums
    page.tsx                   # Главная страница витрины + фиксированный AI-виджет
    admin/page.tsx             # Админ-панель (вход + 5 вкладок управления)
    tma/page.tsx               # Telegram Mini App (каталог UZS, запись, AI-ассистент)
    api/
      health/route.ts
      content/route.ts
      services/route.ts
      chat/route.ts
      chat/messages/[id]/route.ts
      feedback/route.ts
      admin/auth/login/route.ts
      admin/auth/logout/route.ts
      admin/auth/me/route.ts
      admin/content/route.ts
      admin/services/route.ts
      admin/services/[id]/route.ts
      admin/qa/route.ts
      admin/qa/[id]/route.ts
      admin/messages/route.ts
      admin/messages/[id]/route.ts
      admin/feedback/route.ts
      admin/feedback/[id]/route.ts
      telegram/verify/route.ts
      telegram/webhook/route.ts
  components/
    Header.tsx
    HeroSection.tsx
    BrandsMarquee.tsx
    CapabilitiesBento.tsx
    ServiceCatalog.tsx
    ProcessSection.tsx
    ReviewsSection.tsx
    BookingSection.tsx
    Footer.tsx
    AiAssistantWidget.tsx
    admin/...
    tma/...
  db/
    index.ts                   # Клиент Neon + Drizzle
    schema.ts                  # Таблицы PostgreSQL
    seed.ts                    # Идемпотентный сид контента, услуг (UZS) и Q&A
  lib/
    format.ts                  # Форматирование UZS и +998 (XX) XXX-XX-XX
    ai.ts                      # Поиск по БД Q&A + вызов Gemini 3.1 Flash-Lite / Groq
    auth.ts                    # JWT-сессии админа
    telegram.ts                # Отправка сообщений ботом и верификация initData
  data/
    default-content.ts         # Начальные данные и типы для Stage 2 и fallback/seed
```

## 3. Схема базы данных (Neon PostgreSQL)
1. **`site_content`**
   - `id`: `serial` PK
   - `key`: `text` unique not null (`hero_eyebrow`, `hero_title`, `hero_subtitle`, `address`, `phone`, `hours`, `about_title`, `about_text`)
   - `value`: `text` not null
   - `label`: `text` not null
   - `updated_at`: `timestamp` default now
2. **`services`**
   - `id`: `serial` PK
   - `title`: `text` not null
   - `category`: `text` not null
   - `description`: `text` not null
   - `price_uzs`: `integer` not null
   - `duration_min`: `integer` not null
   - `is_active`: `boolean` not null default true
   - `sort_order`: `integer` not null default 0
   - `created_at`: `timestamp` default now
3. **`qa_entries`**
   - `id`: `serial` PK
   - `question`: `text` not null
   - `normalized_question`: `text` not null
   - `keywords`: `text` not null default `''`
   - `answer`: `text` not null
   - `source`: `text` not null (`'admin' | 'ai'`)
   - `hit_count`: `integer` not null default 0
   - `created_at`: `timestamp` default now
   - `updated_at`: `timestamp` default now
4. **`chat_sessions`**
   - `id`: `text` PK (UUID)
   - `client_type`: `text` not null default `'web'` (`'web' | 'tma'`)
   - `telegram_user_id`: `text` nullable
   - `created_at`: `timestamp` default now
5. **`chat_messages`**
   - `id`: `serial` PK
   - `session_id`: `text` FK -> `chat_sessions.id` on delete cascade
   - `role`: `text` not null (`'user' | 'assistant'`)
   - `content`: `text` not null
   - `source`: `text` not null (`'user' | 'admin_kb' | 'ai'`)
   - `qa_entry_id`: `integer` FK -> `qa_entries.id` on delete set null
   - `is_edited`: `boolean` not null default false
   - `created_at`: `timestamp` default now
   - `updated_at`: `timestamp` default now
6. **`feedback_requests`**
   - `id`: `serial` PK
   - `name`: `text` not null
   - `phone`: `text` not null (формат `+998 (XX) XXX-XX-XX`)
   - `car_model`: `text` not null
   - `service_summary`: `text` not null default `''`
   - `estimated_uzs`: `integer` not null default 0
   - `message`: `text` not null default `''`
   - `source`: `text` not null default `'web'` (`'web' | 'tma'`)
   - `telegram_user_id`: `text` nullable
   - `status`: `text` not null default `'new'` (`'new' | 'in_progress' | 'done'`)
   - `telegram_sent`: `boolean` not null default false
   - `created_at`: `timestamp` default now

## 4. Логика AI-ассистента
1. Пользователь отправляет текст `question` (с `sessionId`).
2. Вопрос нормализуется (нижний регистр, очистка пунктуации, токенизация).
3. Поиск в `qa_entries`:
   - Точное совпадение `normalized_question`, затем нечеткое совпадение по триграммам/пересечению ключевых слов (порог релевантности).
   - Записи с `source = 'admin'` имеют высший приоритет над `source = 'ai'`.
4. **Ветка A (найдено в БД):**
   - Инкрементируется `hit_count`.
   - Возвращается ответ с `source: 'admin_kb'` (или `'ai'` если запись была из кеша ИИ, но отдана из БД).
5. **Ветка B (не найдено в БД):**
   - Загружается актуальный прайс-лист из таблицы `services` и контакты из `site_content`.
   - Формируется запрос к `gemini-3.1-flash-lite` (если задан `GEMINI_API_KEY` и провайдер активен) или к Groq `llama-3.3-70b-versatile` (если задан `GROQ_API_KEY`). При ошибке одного провайдера выполняется fallback на второй.
   - Полученный ответ и вопрос сохраняются в `qa_entries` (`source = 'ai'`), чтобы следующий аналогичный вопрос уже брался из БД.
6. Сохраняются оба сообщения (`user` и `assistant`) в `chat_messages`.
7. При `PATCH /api/chat/messages/[id]` обновляется текст пользовательского сообщения (`is_edited = true`), а при передаче `regenerate: true` генерируется новый ответ для последующего ассистентского сообщения (или создается обновленный ответ). При `DELETE /api/chat/messages/[id]` сообщение удаляется из БД.

## 5. Дизайн-система
- **Цветовая палитра (единая темная тема):**
  - Фон: `#0D0F12`, карточки/панели: `#151920`, поднятые элементы: `#1C222B`
  - Текст основной: `#F3F5F7`, вторичный: `#9AA4B2`
  - Акцент: `#F97316` (сигнальный оранжевый), hover: `#EA580C`
- **Типографика:** `Manrope` (UI/заголовки) + `JetBrains Mono` (цены в сумах, коды, номера телефонов).
- **Правила качества:** без длинных тире (`—`) в интерфейсе, без `lucide-react`, без `h-screen`, единая шкала скруглений (`rounded-2xl` / `rounded-xl`), единая формулировка CTA «Записаться на сервис».

## 6. Переменные окружения
- `DATABASE_URL` — строка подключения Neon PostgreSQL
- `AI_PROVIDER` — `gemini` или `groq`
- `GEMINI_API_KEY` — ключ Google AI Studio
- `GROQ_API_KEY` — ключ Groq
- `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_JWT_SECRET` — доступ в `/admin`
- `TELEGRAM_BOT_TOKEN` / `TELEGRAM_ADMIN_CHAT_ID` / `NEXT_PUBLIC_APP_URL` — для Telegram Mini App и отправки заявок боту
