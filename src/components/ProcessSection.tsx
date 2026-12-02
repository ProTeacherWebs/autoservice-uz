"use client";

import { motion, useReducedMotion } from "motion/react";
import { PROCESS_STEPS } from "@/data/default-content";

export function ProcessSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section id="process" className="border-t border-white/10 py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-[#F3F5F7] sm:text-4xl">
            Как проходит обслуживание автомобиля
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#9AA4B2]">
            Четыре понятных этапа от приемки до выдачи автомобиля с гарантией.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className="rounded-2xl border border-white/10 bg-[#151920] p-6"
            >
              <span className="font-mono text-sm font-semibold text-[#F97316]">
                {item.step}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-[#F3F5F7]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
