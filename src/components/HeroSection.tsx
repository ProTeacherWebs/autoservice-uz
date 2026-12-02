"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowDownRight, Calculator } from "@phosphor-icons/react";
import type { SiteContentMap } from "@/data/default-content";

interface HeroSectionProps {
  content: SiteContentMap;
}

export function HeroSection({ content }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const videoY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[100dvh] items-end overflow-hidden bg-[#111315] pt-24 pb-14 sm:pb-20"
    >
      <motion.div
        style={reduceMotion ? undefined : { scale: videoScale, y: videoY }}
        className="pointer-events-none absolute inset-0"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/videos/hero-poster.jpg"
          aria-label="Видеоролик техцентра Vektor Auto в Ташкенте"
          className="h-full w-full object-cover"
        >
          <source src="/videos/hero-tashkent.mp4" type="video/mp4" />
        </video>
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111315] via-[#111315]/45 to-[#111315]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111315]/80 via-[#111315]/25 to-transparent"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl items-end justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <h1 className="font-display text-4xl font-medium uppercase leading-[1.03] tracking-[0.02em] text-[#F7F5F0] sm:text-6xl lg:text-[64px]">
            {content.hero_title}
          </h1>
          <p className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#D8D6CF] sm:text-lg">
            {content.hero_subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#booking"
              className="inline-flex items-center gap-2 whitespace-nowrap bg-[#A89060] px-6 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] active:scale-[0.98]"
            >
              <span>Записаться на сервис</span>
              <ArrowDownRight size={16} weight="bold" aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex items-center gap-2 whitespace-nowrap border border-[#C5AE7E]/70 bg-[#111315]/60 px-6 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#F7F5F0] backdrop-blur-sm transition-colors hover:border-[#C5AE7E] hover:bg-[#A89060]/15 active:scale-[0.98]"
            >
              <Calculator size={16} weight="regular" aria-hidden="true" />
              <span>Рассчитать ТО</span>
            </a>
          </div>
        </motion.div>

        <a
          href="#brands"
          aria-label="Перейти к разделам"
          className="hidden flex-col items-center gap-2 pb-1 text-[#C5AE7E] transition-opacity hover:opacity-80 sm:flex"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F7F5F0]/80">
            Scroll
          </span>
          <span className="h-10 w-px bg-[#A89060]/70" />
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#A89060] bg-[#111315]/70 text-[#F7F5F0]">
            <ArrowDown size={13} weight="bold" aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
}
