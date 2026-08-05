import type { Metadata } from "next";
import { Syne, Outfit, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";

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
  title: SITE.name,
  description: SITE.description,
  // images를 적지 않는다 — app/opengraph-image.tsx가 og:image를 자동으로 채운다.
  // 여기서 또 지정하면 파일 규약이 만든 항목과 둘 다 나가 크롤러가 어느 쪽을
  // 고를지 알 수 없다. 상세 라우트는 자기 generateMetadata가 덮어쓴다
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    url: "/",
    title: SITE.name,
    description: SITE.description,
  },
  // summary_large_image — OG가 1200x630이라 작은 정사각 썸네일로 잘리면 안 된다
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description,
  },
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
