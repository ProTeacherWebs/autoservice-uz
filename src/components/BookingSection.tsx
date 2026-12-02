"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Phone, Clock, CheckCircle, PaperPlaneTilt } from "@phosphor-icons/react";
import type { ServiceItem, SiteContentMap } from "@/data/default-content";
import { formatUzPhone, formatUzs, isValidUzPhone } from "@/lib/format";

interface BookingSectionProps {
  content: SiteContentMap;
  selectedServices: ServiceItem[];
}

export function BookingSection({
  content,
  selectedServices,
}: BookingSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 (");
  const [carModel, setCarModel] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const estimatedTotal = selectedServices.reduce(
    (sum, s) => sum + s.priceUzs,
    0,
  );
  const serviceSummary = selectedServices.map((s) => s.title).join(", ");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Введите ваше имя (минимум 2 символа)");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Укажите корректный номер телефона в формате +998 (XX) XXX-XX-XX");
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
    <section id="booking" className="border-t border-white/10 py-20 lg:py-24">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl">
            Запись и обратная связь
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA4B2]">
            Оставьте контакты, чтобы мастер-приемщик подтвердил время заезда в
            бокс и уточнил наличие запчастей.
          </p>

          <div className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-[#151920] p-6">
            <div className="flex items-start gap-3.5">
              <MapPin
                size={20}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#F97316]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[#9AA4B2]">Адрес</p>
                <p className="mt-1 text-sm text-[#F3F5F7]">{content.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Phone
                size={20}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#F97316]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[#9AA4B2]">Телефон</p>
                <a
                  href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                  className="mt-1 inline-block font-mono text-sm text-[#F3F5F7] hover:text-[#F97316]"
                >
                  {content.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Clock
                size={20}
                weight="regular"
                className="mt-0.5 shrink-0 text-[#F97316]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-[#9AA4B2]">График работы</p>
                <p className="mt-1 text-sm text-[#F3F5F7]">{content.hours}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-[#151920] p-6 sm:p-8">
            {isSubmitted ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-center gap-3 text-emerald-400">
                  <CheckCircle size={24} weight="bold" aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-[#F3F5F7]">
                    Заявка принята в работу
                  </h3>
                </div>
                <p className="mt-2 text-sm text-[#9AA4B2]">
                  Мастер-приемщик свяжется с вами в ближайшее время по
                  указанному номеру +998.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="mt-5 rounded-xl border border-white/15 bg-[#1C222B] px-4 py-2.5 text-sm font-medium text-[#F3F5F7] transition-colors hover:border-white/30"
                >
                  Создать еще одну заявку
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {selectedServices.length > 0 && (
                  <div className="rounded-xl border border-[#F97316]/40 bg-[#1C222B] p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#9AA4B2]">
                      <span>Выбранные услуги из калькулятора</span>
                      <span className="font-mono font-semibold text-[#F97316] tabular-nums">
                        {formatUzs(estimatedTotal)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#F3F5F7]">
                      {serviceSummary}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-name"
                      className="text-sm font-medium text-[#F3F5F7]"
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
                      className="h-11 rounded-xl border border-white/15 bg-[#0D0F12] px-3.5 text-sm text-[#F3F5F7] placeholder:text-[#9AA4B2]/60 focus:border-[#F97316] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="booking-phone"
                      className="text-sm font-medium text-[#F3F5F7]"
                    >
                      Телефон (Узбекистан)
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
                      className="h-11 rounded-xl border border-white/15 bg-[#0D0F12] px-3.5 font-mono text-sm text-[#F3F5F7] placeholder:text-[#9AA4B2]/60 focus:border-[#F97316] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-car"
                    className="text-sm font-medium text-[#F3F5F7]"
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
                    placeholder="Chevrolet Malibu 2 (2022) / 01 A 123 AA"
                    className="h-11 rounded-xl border border-white/15 bg-[#0D0F12] px-3.5 text-sm text-[#F3F5F7] placeholder:text-[#9AA4B2]/60 focus:border-[#F97316] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="booking-message"
                    className="text-sm font-medium text-[#F3F5F7]"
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
                    className="rounded-xl border border-white/15 bg-[#0D0F12] p-3.5 text-sm text-[#F3F5F7] placeholder:text-[#9AA4B2]/60 focus:border-[#F97316] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-rose-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] px-6 py-3.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
                >
                  <PaperPlaneTilt size={17} weight="bold" aria-hidden="true" />
                  <span>
                    {isSubmitting ? "Отправка..." : "Записаться на сервис"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
