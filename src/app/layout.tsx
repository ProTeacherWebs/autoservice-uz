import type { Metadata } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vektor Auto | Автосервис и диагностика в Ташкенте",
  description:
    "Профессиональный автосервис в Ташкенте: плановое ТО, компьютерная диагностика, ремонт ходовой и обслуживание BYD/EV. Прозрачные цены в узбекских сумах.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${manrope.variable} ${jetbrainsMono.variable} dark scroll-smooth`}
    >
      <body className="min-h-[100dvh] bg-[#0D0F12] text-[#F3F5F7] font-sans antialiased selection:bg-[#F97316] selection:text-[#0D0F12]">
        {children}
      </body>
    </html>
  );
}
