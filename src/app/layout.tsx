import type { Metadata } from "next";
import { Oswald, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VEKTOR AUTO | Архитектурный автосервис в Ташкенте",
  description:
    "Автосервис и диагностический центр в Ташкенте: плановое ТО, компьютерная диагностика, обслуживание BYD, Chevrolet, Kia и премиальных авто. Прозрачные цены в сумах.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      className={`${oswald.variable} ${manrope.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="min-h-[100dvh] bg-[#EDEBE6] text-[#111315] font-sans antialiased selection:bg-[#A89060] selection:text-[#111315]">
        {children}
      </body>
    </html>
  );
}
