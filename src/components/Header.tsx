"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { List, X, Wrench } from "@phosphor-icons/react";

interface HeaderProps {
  brandName: string;
}

const NAV_LINKS = [
  { href: "#capabilities", label: "Техцентр" },
  { href: "#services", label: "Услуги и цены" },
  { href: "#process", label: "Процесс" },
  { href: "#booking", label: "Контакты" },
];

export function Header({ brandName }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0F12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#F3F5F7] transition-colors hover:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F97316] text-[#0D0F12]">
            <Wrench size={18} weight="bold" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">
            {brandName}
          </span>
        </Link>

        <nav
          aria-label="Основная навигация"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-sm text-[#9AA4B2] transition-colors hover:text-[#F3F5F7]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/tma"
            className="whitespace-nowrap text-sm text-[#9AA4B2] transition-colors hover:text-[#F3F5F7]"
          >
            Telegram Mini App
          </Link>
          <Link
            href="/admin"
            className="whitespace-nowrap text-sm text-[#9AA4B2] transition-colors hover:text-[#F3F5F7]"
          >
            Админ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#booking"
            className="hidden whitespace-nowrap rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C] active:scale-[0.98] sm:inline-flex"
          >
            Записаться на сервис
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#151920] text-[#F3F5F7] transition-colors hover:border-white/20 lg:hidden"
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
            className="border-t border-white/10 bg-[#151920] px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-2 py-2 text-sm text-[#F3F5F7] transition-colors hover:bg-[#1C222B]"
                >
                  {item.label}
                </a>
              ))}
              <div className="flex items-center gap-4 border-t border-white/10 pt-3">
                <Link
                  href="/tma"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm text-[#9AA4B2] hover:text-[#F3F5F7]"
                >
                  Telegram Mini App
                </Link>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="text-sm text-[#9AA4B2] hover:text-[#F3F5F7]"
                >
                  Админ-панель
                </Link>
              </div>
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="mt-1 inline-flex items-center justify-center rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C]"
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
