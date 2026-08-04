import type { Metadata } from "next";
import { Syne, Outfit } from "next/font/google";
import "./globals.css";

// 제목용 — resume와 동일 서체로 통일
const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

// 본문용
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portfolio | Frontend Developer",
  description: "프론트엔드 개발자 포트폴리오",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${syne.variable} ${outfit.variable}`}>
      <body className="font-[family-name:var(--font-outfit)] bg-bg text-text antialiased">
        {children}
      </body>
    </html>
  );
}
