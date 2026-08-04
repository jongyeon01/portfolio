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

// 데이터 티어(라벨·기간·스택) — 가변폰트가 아니라 weight 명시가 필수
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

// 상세 라우트의 OG 이미지가 상대 경로라 기준 URL이 필요하다.
// Vercel이 프로덕션 도메인을 VERCEL_PROJECT_PRODUCTION_URL로 주입하므로
// .env도 대시보드 설정도 필요 없고, 커스텀 도메인을 붙여도 따라간다.
// 프리뷰 배포에서도 프로덕션 도메인이 들어와 OG 링크가 한곳을 가리킨다.
// 로컬에는 이 변수가 없어 localhost로 떨어진다.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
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
