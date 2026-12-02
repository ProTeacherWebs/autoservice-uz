"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { List, Phone, X } from "@phosphor-icons/react";
import { MagneticButton } from "@/components/MagneticButton";

interface HeaderProps {
  brandName: string;
  phone: string;
}

const LEFT_LINKS = [
  { href: "#featured", label: "Витрина услуг" },
  { href: "#services", label: "Калькулятор ТО" },
];

const RIGHT_LINKS = [
  { href: "#editorial", label: "Техцентр" },
  { href: "#booking", label: "Контакты" },
];

export function Header({ brandName, phone }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const next = latest > 48;
    if (next !== scrolled) {
      setScrolled(next);
    }
  });

  const parts = brandName.trim().split(/\s+/);
  const topWord = (parts[0] ?? "VEKTOR").toUpperCase();
  const bottomWord = (parts.slice(1).join(" ") || "AUTO")
    .toUpperCase()
    .split("")
    .join(" ");

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? "border-b border-[#A89060]/30 bg-[#111315]/95 backdrop-blur-md"
          : "bg-gradient-to-b from-[#111315]/85 via-[#111315]/45 to-transparent"
      }`}
    >
      <div className="mx-auto hidden max-w-7xl items-center justify-between border-b border-white/10 px-6 py-2 text-[11px] uppercase tracking-[0.16em] text-[#C5AE7E] md:flex lg:px-8">
        <div className="flex items-center gap-6">
          <a
            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex items-center gap-1.5 font-mono transition-colors hover:text-[#F7F5F0]"
          >
            <Phone size={12} weight="regular" aria-hidden="true" />
            <span>{phone}</span>
          </a>
          <span>Ташкент · пр. Амира Темура, 108</span>
        </div>
        <div className="flex items-center gap-6">
          <span>Ежедневно 09:00 - 20:00</span>
          <a
            href="#booking"
            className="nav-link-underline transition-colors hover:text-[#F7F5F0]"
          >
            Онлайн-запись
          </a>
        </div>
      </div>

      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:grid lg:grid-cols-12 lg:px-8">
        <nav
          aria-label="Основные разделы слева"
          className="hidden items-center gap-8 lg:col-span-4 lg:flex"
        >
          {LEFT_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link-underline whitespace-nowrap font-display text-sm uppercase tracking-[0.12em] text-[#F7F5F0] transition-colors hover:text-[#C5AE7E]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <Link
          href="/"
          className="flex flex-col items-start lg:col-span-4 lg:items-center"
          aria-label={brandName}
        >
          <span className="font-display text-2xl font-semibold leading-none tracking-[0.06em] text-[#C5AE7E]">
            {topWord}
          </span>
          <span className="mt-0.5 font-mono text-[10px] tracking-[0.38em] text-[#C5AE7E]/90">
            {bottomWord}
          </span>
        </Link>

        <div className="flex items-center justify-end gap-6 lg:col-span-4">
          <nav
            aria-label="Основные разделы справа"
            className="hidden items-center gap-8 lg:flex"
          >
            {RIGHT_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link-underline whitespace-nowrap font-display text-sm uppercase tracking-[0.12em] text-[#F7F5F0] transition-colors hover:text-[#C5AE7E]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <MagneticButton className="hidden sm:inline-block">
            <a
              href="#booking"
              className="inline-flex whitespace-nowrap border border-[#A89060] px-4 py-2 font-display text-xs uppercase tracking-[0.14em] text-[#C5AE7E] transition-colors hover:bg-[#A89060] hover:text-[#111315] active:scale-[0.97]"
            >
              Записаться на сервис
            </a>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            className="flex h-10 w-10 items-center justify-center border border-[#A89060]/50 bg-[#181B1F]/90 text-[#C5AE7E] transition-colors hover:border-[#C5AE7E] lg:hidden"
          >
            {mobileOpen ? (
              <X size={20} weight="regular" aria-hidden="true" />
            ) : (
              <List size={20} weight="regular" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-t border-[#A89060]/25 bg-[#111315] px-4 py-5 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {[...LEFT_LINKS, ...RIGHT_LINKS].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/10 py-2.5 font-display text-base uppercase tracking-[0.12em] text-[#F7F5F0] transition-colors hover:text-[#C5AE7E]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="pt-1 font-mono text-xs text-[#C5AE7E]"
              >
                {phone}
              </a>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-2 inline-flex items-center justify-center bg-[#A89060] px-4 py-3 font-display text-sm uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E]"
              >
                Записаться на сервис
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
