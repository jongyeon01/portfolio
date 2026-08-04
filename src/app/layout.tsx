import type { Metadata } from "next";
import { Syne, Outfit, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// 디스플레이 — resume와 동일 서체로 통일. 가변폰트라 weight 생략
const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

// 본문 — 가변폰트
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

// 데이터 티어(라벨·연도·스택) — 가변폰트가 아니라 weight 명시가 필수
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Portfolio | Frontend Developer",
  description: "프론트엔드 개발자 포트폴리오",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${syne.variable} ${outfit.variable} ${plexMono.variable}`}
    >
      {/* 폰트 패밀리는 globals.css의 --font-sans가 지정한다(한글 폴백 포함) */}
      <body className="bg-bg text-text antialiased">{children}</body>
    </html>
  );
}
