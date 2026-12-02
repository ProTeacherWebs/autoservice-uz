"use client";

import { motion, useReducedMotion } from "motion/react";
import { PROCESS_STEPS } from "@/data/default-content";

export function ProcessSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="process"
      className="border-t border-[#111315]/10 bg-[#EDEBE6] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-medium uppercase tracking-[0.02em] text-[#111315] sm:text-5xl">
            Регламент обслуживания автомобиля
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#4F545C]">
            Четыре последовательных этапа от приемки до выдачи автомобиля с
            гарантией 6 месяцев.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="border border-[#111315]/10 bg-[#F7F5F0] p-6"
            >
              <span className="font-mono text-sm font-medium text-[#7D673B]">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-xl font-medium uppercase tracking-[0.02em] text-[#111315]">
                {item.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4F545C]">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
