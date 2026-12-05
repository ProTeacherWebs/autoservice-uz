"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import {
  Check,
  CheckCircle,
  PaperPlaneRight,
  PaperPlaneTilt,
  Plus,
  Robot,
  Wrench,
} from "@phosphor-icons/react";
import {
  SERVICE_CATEGORIES,
  type ChatMessageItem,
  type ServiceCategory,
  type ServiceItem,
  type SiteContentMap,
} from "@/data/default-content";
import {
  formatDurationMin,
  formatUzPhone,
  formatUzs,
  isValidUzPhone,
} from "@/lib/format";

interface TelegramWebAppInstance {
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
  HapticFeedback?: {
    impactOccurred?: (style: "light" | "medium" | "heavy") => void;
    notificationOccurred?: (type: "error" | "success" | "warning") => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

interface TmaAppProps {
  content: SiteContentMap;
  services: ServiceItem[];
}

type TmaTab = "services" | "booking" | "chat";

const QUICK_TMA_QUESTIONS = [
  "Сколько стоит замена масла?",
  "Где вы находитесь в Ташкенте?",
  "Обслуживаете ли BYD и гибриды?",
];

function makeTmaSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `tma-${crypto.randomUUID()}`;
  }
  return "tma-session";
}

export function TmaApp({ content, services }: TmaAppProps) {
  const [activeTab, setActiveTab] = useState<TmaTab>("services");
  const [activeCategory, setActiveCategory] =
    useState<ServiceCategory>("ТО и масла");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const [telegramUserId, setTelegramUserId] = useState<string | null>(null);
  const [isTelegramVerified, setIsTelegramVerified] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 (");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const chatSessionRef = useRef<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  function hapticLight() {
    window.Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("light");
  }

  function handleTelegramReady() {
    const wa = window.Telegram?.WebApp;
    if (!wa) return;

    wa.ready?.();
    wa.expand?.();
    wa.setHeaderColor?.("#111315");
    wa.setBackgroundColor?.("#111315");

    const unsafeUser = wa.initDataUnsafe?.user;
    if (unsafeUser?.id) {
      setTelegramUserId(String(unsafeUser.id));
    }
    const fullName = [unsafeUser?.first_name, unsafeUser?.last_name]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (fullName) {
      setName((prev) => (prev ? prev : fullName));
    }

    if (wa.initData) {
      fetch("/api/telegram/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ initData: wa.initData }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.valid) {
            setIsTelegramVerified(true);
            if (data.user?.id) {
              setTelegramUserId(String(data.user.id));
            }
          }
        })
        .catch(() => undefined);
    }
  }

  const categoryServices = useMemo(
    () =>
      services.filter(
        (s) => s.isActive && s.category === activeCategory,
      ),
    [services, activeCategory],
  );

  const selectedList = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds],
  );

  const totalUzs = useMemo(
    () => selectedList.reduce((acc, s) => acc + s.priceUzs, 0),
    [selectedList],
  );

  function toggleService(id: number) {
    hapticLight();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleBookingSubmit(e: FormEvent) {
    e.preventDefault();
    setBookingError(null);

    if (name.trim().length < 2) {
      setBookingError("Введите ваше имя");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setBookingError("Укажите телефон в формате +998 (XX) XXX-XX-XX");
      return;
    }
    if (carModel.trim().length < 2) {
      setBookingError("Укажите марку и модель автомобиля");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          carModel: carModel.trim(),
          serviceSummary: selectedList.map((s) => s.title).join(", "),
          estimatedUzs: totalUzs,
          message: message.trim(),
          source: "tma",
          telegramUserId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error ?? "Не удалось отправить заявку");
        return;
      }
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.(
        "success",
      );
      setIsSubmitted(true);
      setCarModel("");
      setMessage("");
    } catch {
      setBookingError("Ошибка сети при отправке заявки");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function sendTmaQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || chatLoading) return;
    if (!chatSessionRef.current) {
      chatSessionRef.current = makeTmaSessionId();
    }
    hapticLight();
    setChatLoading(true);
    setChatInput("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: chatSessionRef.current,
          question: trimmed,
          clientType: "tma",
          telegramUserId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.messages) {
        setChatMessages(data.messages);
      }
    } finally {
      setChatLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#111315] pb-24 text-[#F7F5F0]">
      <Script
        src="https://telegram.org/js/telegram-web-app.js"
        strategy="afterInteractive"
        onLoad={handleTelegramReady}
      />

      <header className="sticky top-0 z-30 border-b border-[#A89060]/30 bg-[#111315]/95 px-4 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div>
            <p className="font-display text-lg font-medium uppercase tracking-[0.08em] text-[#C5AE7E]">
              {content.brand_name}
            </p>
            <p className="font-mono text-[10px] text-[#9AA4B2]">
              Ташкент · цены в сум
            </p>
          </div>
          {isTelegramVerified && (
            <span className="border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
              TG VERIFIED
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 pt-5">
        {activeTab === "services" && (
          <div className="space-y-4">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {SERVICE_CATEGORIES.map((category) => {
                const active = category === activeCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      hapticLight();
                      setActiveCategory(category);
                    }}
                    className={`shrink-0 border px-3 py-2 font-display text-xs uppercase tracking-[0.1em] ${
                      active
                        ? "border-[#A89060] bg-[#A89060] text-[#111315]"
                        : "border-white/15 bg-[#181B1F] text-[#9AA4B2]"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              {categoryServices.map((service) => {
                const selected = selectedIds.includes(service.id);
                return (
                  <div
                    key={service.id}
                    className={`border p-4 transition-colors ${
                      selected
                        ? "border-[#C5AE7E] bg-[#181B1F]"
                        : "border-white/10 bg-[#181B1F]/70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-lg uppercase text-[#F7F5F0]">
                          {service.title}
                        </h2>
                        <p className="mt-1 text-xs leading-relaxed text-[#9AA4B2]">
                          {service.description}
                        </p>
                        <p className="mt-2 font-mono text-[11px] text-[#9AA4B2]">
                          {formatDurationMin(service.durationMin)}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-display text-lg text-[#C5AE7E] tabular-nums">
                          {formatUzs(service.priceUzs)}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleService(service.id)}
                          className={`mt-2 inline-flex items-center gap-1 border px-2.5 py-1.5 font-mono text-[11px] uppercase ${
                            selected
                              ? "border-[#C5AE7E] bg-[#C5AE7E] text-[#111315]"
                              : "border-white/20 text-[#F7F5F0]"
                          }`}
                        >
                          {selected ? (
                            <>
                              <Check size={12} weight="bold" aria-hidden="true" />
                              <span>Выбрано</span>
                            </>
                          ) : (
                            <>
                              <Plus size={12} weight="bold" aria-hidden="true" />
                              <span>Выбрать</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedList.length > 0 && (
              <div className="border border-[#A89060]/50 bg-[#181B1F] p-4">
                <div className="flex items-center justify-between text-xs text-[#9AA4B2]">
                  <span>Выбрано услуг: {selectedList.length}</span>
                  <span className="font-display text-xl text-[#C5AE7E] tabular-nums">
                    {formatUzs(totalUzs)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("booking")}
                  className="mt-3 flex w-full items-center justify-center bg-[#A89060] py-3 font-display text-xs font-medium uppercase tracking-[0.14em] text-[#111315]"
                >
                  Перейти к записи
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === "booking" && (
          <div className="space-y-4">
            <h1 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
              Записаться на сервис
            </h1>
            <p className="text-xs leading-relaxed text-[#9AA4B2]">
              Заявка сразу попадает мастеру-приемщику и в Telegram-бот.
            </p>

            {isSubmitted ? (
              <div className="border border-[#A89060]/50 bg-[#181B1F] p-5">
                <div className="flex items-center gap-2.5 text-[#C5AE7E]">
                  <CheckCircle size={22} weight="bold" aria-hidden="true" />
                  <h2 className="font-display text-xl uppercase text-[#F7F5F0]">
                    Заявка отправлена
                  </h2>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#9AA4B2]">
                  Ожидайте звонка или сообщения от мастера Vektor Auto по номеру{" "}
                  {phone}.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-4 border border-[#A89060] px-4 py-2 font-display text-xs uppercase tracking-[0.12em] text-[#C5AE7E]"
                >
                  Новая заявка
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleBookingSubmit}
                className="space-y-4 border border-white/10 bg-[#181B1F] p-4"
                noValidate
              >
                {selectedList.length > 0 && (
                  <div className="border border-[#A89060]/40 bg-[#111315] p-3">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#C5AE7E]">
                      <span>СМЕТА</span>
                      <span>{formatUzs(totalUzs)}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#F7F5F0]">
                      {selectedList.map((s) => s.title).join(", ")}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="tma-name"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
                  >
                    Имя
                  </label>
                  <input
                    id="tma-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Сардор"
                    className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="tma-phone"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
                  >
                    Телефон (+998)
                  </label>
                  <input
                    id="tma-phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                    placeholder="+998 (90) 123-45-67"
                    className="h-10 border border-white/15 bg-[#111315] px-3 font-mono text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="tma-car"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
                  >
                    Автомобиль
                  </label>
                  <input
                    id="tma-car"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="BYD Song Plus / Chevrolet Cobalt"
                    className="h-10 border border-white/15 bg-[#111315] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="tma-msg"
                    className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C5AE7E]"
                  >
                    Комментарий
                  </label>
                  <textarea
                    id="tma-msg"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Удобное время визита или симптомы"
                    className="border border-white/15 bg-[#111315] p-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                {bookingError && (
                  <p role="alert" className="text-xs text-rose-400">
                    {bookingError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 bg-[#A89060] py-3 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] disabled:opacity-50"
                >
                  <PaperPlaneTilt size={16} weight="bold" aria-hidden="true" />
                  <span>
                    {isSubmitting ? "Отправка..." : "Записаться на сервис"}
                  </span>
                </button>
              </form>
            )}
          </div>
        )}

        {activeTab === "chat" && (
          <div className="flex h-[calc(100dvh-165px)] flex-col border border-white/10 bg-[#181B1F]">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chatMessages.length === 0 ? (
                <div className="space-y-3">
                  <div className="border border-white/10 bg-[#111315] p-3 text-xs leading-relaxed text-[#D8D6CF]">
                    Задайте вопрос по ремонту, ценам в сумах или адресу сервиса в
                    Ташкенте.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_TMA_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendTmaQuestion(q)}
                        className="border border-[#A89060]/40 bg-[#111315] px-3 py-2 text-left text-xs text-[#F7F5F0]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "bg-[#A89060] text-[#111315]"
                          : "border border-white/10 bg-[#111315] text-[#F7F5F0]"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              {chatLoading && (
                <p className="text-xs text-[#9AA4B2]">
                  Ассистент формирует ответ...
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendTmaQuestion(chatInput);
              }}
              className="flex gap-2 border-t border-white/10 bg-[#111315] p-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ваш вопрос..."
                className="h-10 flex-1 border border-white/15 bg-[#181B1F] px-3 text-sm text-[#F7F5F0] focus:border-[#C5AE7E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={chatLoading || chatInput.trim().length < 2}
                aria-label="Отправить"
                className="flex h-10 w-10 items-center justify-center bg-[#A89060] text-[#111315] disabled:opacity-50"
              >
                <PaperPlaneRight size={16} weight="bold" aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </main>

      <nav
        aria-label="Навигация Mini App"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#A89060]/30 bg-[#111315]/95 backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-3">
          <button
            type="button"
            onClick={() => {
              hapticLight();
              setActiveTab("services");
            }}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${
              activeTab === "services" ? "text-[#C5AE7E]" : "text-[#9AA4B2]"
            }`}
          >
            <Wrench size={18} aria-hidden="true" />
            <span>Услуги</span>
          </button>
          <button
            type="button"
            onClick={() => {
              hapticLight();
              setActiveTab("booking");
            }}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${
              activeTab === "booking" ? "text-[#C5AE7E]" : "text-[#9AA4B2]"
            }`}
          >
            <PaperPlaneTilt size={18} aria-hidden="true" />
            <span>Запись</span>
          </button>
          <button
            type="button"
            onClick={() => {
              hapticLight();
              setActiveTab("chat");
            }}
            className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${
              activeTab === "chat" ? "text-[#C5AE7E]" : "text-[#9AA4B2]"
            }`}
          >
            <Robot size={18} aria-hidden="true" />
            <span>Ассистент</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
