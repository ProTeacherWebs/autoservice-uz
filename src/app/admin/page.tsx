import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "@phosphor-icons/react/dist/ssr";

export default function AdminPreviewPage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#0D0F12] px-4 text-[#F3F5F7]">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#151920] p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F97316]/15 text-[#F97316]">
          <ShieldCheck size={22} weight="regular" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">
          Админ-панель Vektor Auto
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#9AA4B2]">
          Раздел управления контентом сайта, прайс-листом в узбекских сумах,
          базой Q&amp;A, сообщениями чата и заявками обратной связи будет
          подключен к Neon PostgreSQL на следующих этапах (Этапы 3 и 5).
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F97316] px-4 py-2.5 text-sm font-semibold text-[#0D0F12] transition-colors hover:bg-[#EA580C]"
        >
          <ArrowLeft size={16} weight="bold" aria-hidden="true" />
          <span>Вернуться на главную</span>
        </Link>
      </div>
    </main>
  );
}
