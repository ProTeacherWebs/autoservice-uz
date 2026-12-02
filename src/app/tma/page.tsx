import Link from "next/link";
import { ArrowLeft, DeviceMobile } from "@phosphor-icons/react/dist/ssr";

export default function TelegramMiniAppPreviewPage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#0D0F12] px-4 text-[#F3F5F7]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151920] p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F97316]/15 text-[#F97316]">
          <DeviceMobile size={22} weight="regular" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">
          Telegram Mini App Vektor Auto
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
          Мобильное мини-приложение с каталогом услуг в сумах, онлайн-записью и
          синхронизацией заявок с Telegram-ботом будет подключено на Этапе 6.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C]"
        >
          <ArrowLeft size={16} weight="bold" aria-hidden="true" />
          <span>Вернуться на сайт</span>
        </Link>
      </div>
    </main>
  );
}
