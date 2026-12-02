import Link from "next/link";
import type { SiteContentMap } from "@/data/default-content";

interface FooterProps {
  content: SiteContentMap;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#0D0F12] py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-[#F3F5F7]">
            {content.brand_name}
          </p>
          <p className="mt-1 text-xs text-[#9AA4B2]">
            {content.address} · {content.phone}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#9AA4B2]">
          <a href="#services" className="hover:text-[#F3F5F7]">
            Услуги и цены
          </a>
          <a href="#booking" className="hover:text-[#F3F5F7]">
            Записаться на сервис
          </a>
          <Link href="/tma" className="hover:text-[#F3F5F7]">
            Telegram Mini App
          </Link>
          <Link href="/admin" className="hover:text-[#F3F5F7]">
            Админ-панель
          </Link>
        </div>
      </div>
    </footer>
  );
}
