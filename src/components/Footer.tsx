import type { SiteContentMap } from "@/data/default-content";

interface FooterProps {
  content: SiteContentMap;
}

export function Footer({ content }: FooterProps) {
  const parts = content.brand_name.trim().split(/\s+/);
  const topWord = (parts[0] ?? "VEKTOR").toUpperCase();
  const bottomWord = (parts.slice(1).join(" ") || "AUTO")
    .toUpperCase()
    .split("")
    .join(" ");

  return (
    <footer className="bg-[#111315] text-[#F7F5F0]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top wordmark band framed by thin bronze rules */}
        <div className="flex flex-col items-center border-y border-[#A89060]/35 py-10">
          <span className="font-display text-4xl font-semibold leading-none tracking-[0.08em] text-[#C5AE7E]">
            {topWord}
          </span>
          <span className="mt-1.5 font-mono text-xs tracking-[0.42em] text-[#C5AE7E]/85">
            {bottomWord}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-2">
          <div>
            <p className="font-display text-sm uppercase tracking-[0.16em] text-[#C5AE7E]">
              Техцентр в Ташкенте
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9AA4B2]">
              {content.address}. Инженерная диагностика, регламентное ТО,
              ремонт ходовой части и обслуживание гибридов BYD с прозрачной
              сметой в узбекских сумах.
            </p>
            <p className="mt-4 font-mono text-sm text-[#F7F5F0]">
              {content.phone}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 md:items-end">
            <div className="md:text-right">
              <p className="font-display text-sm uppercase tracking-[0.16em] text-[#C5AE7E]">
                Режим работы
              </p>
              <p className="mt-3 text-sm text-[#F7F5F0]">{content.hours}</p>
            </div>

            <nav
              aria-label="Навигация в подвале"
              className="flex flex-wrap gap-6 font-display text-xs uppercase tracking-[0.14em] text-[#C5AE7E]"
            >
              <a href="#featured" className="hover:text-[#F7F5F0]">
                Витрина услуг
              </a>
              <a href="#services" className="hover:text-[#F7F5F0]">
                Калькулятор ТО
              </a>
              <a href="#editorial" className="hover:text-[#F7F5F0]">
                Техцентр
              </a>
              <a href="#booking" className="hover:text-[#F7F5F0]">
                Записаться на сервис
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
