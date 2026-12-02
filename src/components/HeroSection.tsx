"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowDown,
  ArrowDownRight,
  Calculator,
  Pause,
  Play,
} from "@phosphor-icons/react";
import type { SiteContentMap } from "@/data/default-content";
import { MagneticButton } from "@/components/MagneticButton";
import { EASE_OUT_EXPO } from "@/lib/motion";

interface HeroSectionProps {
  content: SiteContentMap;
}

const VIDEO_SCENES = [
  { id: "01", label: "Ташкент", startSec: 0.05 },
  { id: "02", label: "BYD и гибриды", startSec: 2.55 },
  { id: "03", label: "Динамометрия", startSec: 5.05 },
  { id: "04", label: "OBD-II", startSec: 7.55 },
  { id: "05", label: "Техцентр", startSec: 10.05 },
];

function splitTitleIntoTwoLines(title: string): string[] {
  const words = title.trim().split(/\s+/);
  if (words.length <= 3) return [title];
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")];
}

export function HeroSection({ content }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduceMotion = useReducedMotion();

  const [activeScene, setActiveScene] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const videoY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const titleLines = splitTitleIntoTwoLines(content.hero_title);

  function handleTimeUpdate() {
    const current = videoRef.current?.currentTime ?? 0;
    const nextIdx = Math.min(VIDEO_SCENES.length - 1, Math.floor(current / 2.5));
    if (nextIdx !== activeScene) {
      setActiveScene(nextIdx);
    }
  }

  function handleSeekScene(idx: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = VIDEO_SCENES[idx].startSec;
    setActiveScene(idx);
    if (video.paused) {
      void video.play();
      setIsPaused(false);
    }
  }

  function handleTogglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  }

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
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/videos/hero-poster.jpg"
          onTimeUpdate={handleTimeUpdate}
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

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-10 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
        <div className="max-w-2xl">
          <h1
            aria-label={content.hero_title}
            className="font-display text-4xl font-medium uppercase leading-[1.05] tracking-[0.02em] text-[#F7F5F0] sm:text-6xl lg:text-[64px]"
          >
            {titleLines.map((line, idx) => (
              <span
                key={line}
                aria-hidden="true"
                className="block overflow-hidden pb-[0.08em] -mb-[0.08em]"
              >
                <motion.span
                  initial={reduceMotion ? false : { y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.1,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="block"
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE_OUT_EXPO }}
            className="mt-4 max-w-[54ch] text-base leading-relaxed text-[#D8D6CF] sm:text-lg"
          >
            {content.hero_subtitle}
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.32, ease: EASE_OUT_EXPO }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <MagneticButton>
              <a
                href="#booking"
                className="inline-flex items-center gap-2 whitespace-nowrap bg-[#A89060] px-6 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#111315] transition-colors hover:bg-[#C5AE7E] active:scale-[0.97]"
              >
                <span>Записаться на сервис</span>
                <ArrowDownRight size={16} weight="bold" aria-hidden="true" />
              </a>
            </MagneticButton>

            <MagneticButton>
              <a
                href="#services"
                className="inline-flex items-center gap-2 whitespace-nowrap border border-[#C5AE7E]/70 bg-[#111315]/60 px-6 py-3.5 font-display text-sm font-medium uppercase tracking-[0.14em] text-[#F7F5F0] backdrop-blur-sm transition-colors hover:border-[#C5AE7E] hover:bg-[#A89060]/15 active:scale-[0.97]"
              >
                <Calculator size={16} weight="regular" aria-hidden="true" />
                <span>Рассчитать ТО</span>
              </a>
            </MagneticButton>
          </motion.div>
        </div>

        <div className="flex items-end justify-between gap-6 lg:flex-col lg:items-end">
          {/* Interactive Showreel Scene Switcher */}
          <div
            aria-label="Управление сценами видеоролика"
            className="flex flex-wrap items-center gap-1.5 border border-white/15 bg-[#111315]/75 p-1.5 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={handleTogglePlayback}
              aria-label={isPaused ? "Воспроизвести видео" : "Пауза видео"}
              className="flex h-7 w-7 items-center justify-center border border-[#A89060]/40 text-[#C5AE7E] transition-colors hover:bg-[#A89060] hover:text-[#111315]"
            >
              {isPaused ? (
                <Play size={12} weight="fill" aria-hidden="true" />
              ) : (
                <Pause size={12} weight="fill" aria-hidden="true" />
              )}
            </button>

            {VIDEO_SCENES.map((scene, idx) => {
              const active = idx === activeScene;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => handleSeekScene(idx)}
                  aria-pressed={active}
                  title={scene.label}
                  className={`relative px-2 py-1 font-mono text-[10px] tracking-[0.12em] transition-colors ${
                    active
                      ? "text-[#111315]"
                      : "text-[#D8D6CF]/80 hover:text-[#F7F5F0]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId={reduceMotion ? undefined : "heroSceneActive"}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#C5AE7E]"
                    />
                  )}
                  <span className="relative z-10">{scene.id}</span>
                </button>
              );
            })}
          </div>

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
      </div>
    </section>
  );
}
