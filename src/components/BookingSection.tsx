"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  MapPin,
  Phone,
  Clock,
  CheckCircle,
  PaperPlaneTilt,
  Copy,
  Check,
} from "@phosphor-icons/react";
import type { ServiceItem, SiteContentMap } from "@/data/default-content";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";
import { MagneticButton } from "@/components/MagneticButton";
import { SPRING_SNAPPY } from "@/lib/motion";

interface BookingSectionProps {
  content: SiteContentMap;
  selectedServices: ServiceItem[];
  vehicleClassLabel: string;
  priceMultiplier: number;
}

export function BookingSection({
  content,
  selectedServices,
  vehicleClassLabel,
  priceMultiplier,
}: BookingSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 (");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const reduceMotion = useReducedMotion();

  const estimatedTotal = selectedServices.reduce(
    (sum, s) => sum + Math.round((s.priceUzs * priceMultiplier) / 1000) * 1000,
    0,
  );
  const serviceSummary =
    selectedServices.length > 0
      ? `[${vehicleClassLabel}] ${selectedServices.map((s) => s.title).join(", ")}`
      : "";

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(content.phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      setCopiedPhone(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Введите ваше имя (минимум 2 символа)");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError(
        "Укажите корректный номер телефона в формате +998 (XX) XXX-XX-XX",
      );
      return;
    }
    if (carModel.trim().length < 2) {
      setError("Укажите марку и модель автомобиля");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          carModel: carModel.trim(),
          serviceSummary,
          estimatedUzs: estimatedTotal,
          message: message.trim(),
          source: "web",
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Не удалось отправить заявку");
        return;
      }

      setIsSubmitted(true);
      setName("");
      setPhone("+998 (");
      setCarModel("");
      setMessage("");
    } catch {
      setError("Ошибка сети при отправке заявки");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="border-t border-[#A89060]/30 bg-[#111315] py-20 text-[#F7F5F0] lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.04em] text-[#C5AE7E] sm:text-4xl">
            Связаться и записаться
          </h2>
          <p className="mt-4 font-display text-xl uppercase tracking-[0.06em] text-[#F7F5F0]">
            {content.brand_name} Tashkent
          </p>
          <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-[#9AA4B2]">
            Оставьте контакты, и мастер-приемщик подтвердит время заезда в
            бокс, стоимость в сумах и наличие оригинальных расходников.
          </p>

          <div className="mt-8 space-y-5 border-t border-white/10 pt-6">
            <div className="flex items-start gap-3.5">
              <MapPin
                size={18}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#C5AE7E]"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]">
                  Адрес
                </p>
                <p className="mt-1 text-sm text-[#F7F5F0]">{content.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone
                size={18}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#C5AE7E]"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]">
                  Телефон
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                    className="font-mono text-sm text-[#F7F5F0] hover:text-[#C5AE7E]"
                  >
                    {content.phone}
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyPhone()}
                    aria-label="Скопировать номер телефона"
                    className="inline-flex items-center gap-1 border border-white/15 px-2 py-0.5 font-mono text-[11px] text-[#C5AE7E] transition-colors hover:border-[#C5AE7E]"
                  >
                    {copiedPhone ? (
                      <>
                        <Check size={12} weight="bold" aria-hidden="true" />
                        <span>Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy size={12} weight="regular" aria-hidden="true" />
                        <span>Копия</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock
                size={18}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#C5AE7E]"
                aria-hidden="true"
              />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C5AE7E]">
                  График работы
                </p>
                <p className="mt-1 text-sm text-[#F7F5F0]">{content.hours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-white/10 bg-[#181B1F] p-6 sm:p-10">
            {isSubmitted ? (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="border border-[#A89060]/50 bg-[#111315] p-6"
              >
                <div className="flex items-center gap-3 text-[#C5AE7E]">
                  <CheckCircle size={24} weight="bold" aria-hidden="true" />
                  <h3 className="font-display text-2xl uppercase tracking-[0.04em] text-[#F7F5F0]">
                    Заявка принята в работу
                  </h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
                  Мастер-приемщик свяжется с вами в ближайшее время по номеру
                  +998 для подтверждения времени визита.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-6 border border-[#A89060] px-5 py-2.5 font-display text-xs uppercase tracking-[0.14em] text-[#C5AE7E] transition-colors hover:bg-[#A89060] hover:text-[#111315]"
                >
                  Создать еще одну заявку
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-7" noValidate>
                {selectedServices.length > 0 && (
                  <div className="border border-[#A89060]/40 bg-[#111315] p-4">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-[#C5AE7E]">
                      <span>ВЫБРАННЫЕ УСЛУГИ</span>
                      <span className="tabular-nums">
                        {formatUzs(estimatedTotal)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#F7F5F0]">
                      {serviceSummary}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-name"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5AE7E]"
                    >
                      Имя
                    </label>
                    <input
                      id="booking-name"
                      name="name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Сардор Алимов"
                      className="h-11 border-b border-white/25 bg-transparent px-0 text-sm text-[#F7F5F0] placeholder:text-[#9AA4B2]/55 focus:border-[#C5AE7E] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-phone"
                      className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5AE7E]"
                    >
                      Телефон (+998)
                    </label>
                    <input
                      id="booking-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phone}
                      onChange={(e) => setPhone(formatUzPhone(e.target.value))}
                      placeholder="+998 (90) 123-45-67"
                      className="h-11 border-b border-white/25 bg-transparent px-0 font-mono text-sm text-[#F7F5F0] placeholder:text-[#9AA4B2]/55 focus:border-[#C5AE7E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-car"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5AE7E]"
                  >
                    Марка, модель и год автомобиля
                  </label>
                  <input
                    id="booking-car"
                    name="carModel"
                    type="text"
                    required
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="BYD Song Plus (2024) / 01 A 123 AA"
                    className="h-11 border-b border-white/25 bg-transparent px-0 text-sm text-[#F7F5F0] placeholder:text-[#9AA4B2]/55 focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-message"
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C5AE7E]"
                  >
                    Комментарий или симптомы неисправности
                  </label>
                  <textarea
                    id="booking-message"
                    name="message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Например: плановое ТО на 40 000 км, проверка тормозных колодок"
                    className="border-b border-white/25 bg-transparent py-2 text-sm text-[#F7F5F0] placeholder:text-[#9AA4B2]/55 focus:border-[#C5AE7E] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-rose-400">
                    {error}
                  </p>
                )}

                <div className="flex justify-end">
                  <MagneticButton className="w-full sm:w-auto">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex w-full items-center justify-center gap-2 border border-[#A89060] bg-[#A89060] px-7 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] active:scale-[0.97] disabled:opacity-60 sm:w-auto"
                    >
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                          key={isSubmitting ? "sending" : "idle"}
                          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={SPRING_SNAPPY}
                          className="inline-flex items-center gap-2"
                        >
                          <PaperPlaneTilt
                            size={16}
                            weight="bold"
                            aria-hidden="true"
                          />
                          <span>
                            {isSubmitting
                              ? "Отправка..."
                              : "Записаться на сервис"}
                          </span>
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </MagneticButton>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
