import type { Metadata } from "next";
import { Syne, Outfit, IBM_Plex_Mono, Black_Han_Sans } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";
import { SITE } from "@/lib/site";

// 디스플레이 — resume와 동일 서체로 통일. 가변폰트라 weight 생략
const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

// 한글 디스플레이 — Syne는 라틴 전용이라 교체가 아니라 '추가'다(§13.2).
// 영문 티어(상세 제목·Contact 이메일)는 계속 Syne를 쓴다.
// 가변폰트가 아니라 400 단일이므로 굵기를 올리면 합성 볼드가 걸린다 —
// 소비 지점에서 font-normal로 못 박는다(Hero)
// subsets에 "korean"은 없다 — Google Fonts가 노출하는 선택지가 latin뿐이고,
// 한글 글리프는 unicode-range 청크로 항상 딸려 온다(브라우저가 필요한 것만 받는다)
const blackHanSans = Black_Han_Sans({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-black-han-sans",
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
      className={`${syne.variable} ${blackHanSans.variable} ${outfit.variable} ${plexMono.variable}`}
    >
      {/* 폰트 패밀리는 globals.css의 --font-sans가 지정한다(한글 폴백 포함) */}
      {/* 커서는 여기(layout)에 둔다 — 상세 라우트에도 링크가 있어 메인 전용인
          프리로더·ScrollSmoother와 소비 범위가 다르다. fixed지만 body 직속이라
          wrapper 바깥 조건도 만족한다(§5.3) */}
      {/* suppressHydrationWarning은 body에만 건다 — 확장 프로그램이 React가
          로드되기 전에 body에 속성을 꽂아 하이드레이션 경고를 만든다
          (제보: ColorZilla의 cz-shortcut-listen. 확장 없는 브라우저에서는
          경고 0건이고 SSR body 속성은 className 하나뿐이라 우리 코드는 무죄다).
          우리가 못 막는 외부 변경이라 React가 권하는 유일한 처방이다.
          **한 단계만 억제한다** — body 자신의 속성·텍스트만 넘어가고 자손의
          미스매치는 그대로 잡히므로 진짜 버그를 가리지 않는다. 같은 이유로
          자식 컴포넌트에는 퍼뜨리지 않는다 */}
      <body className="bg-bg text-text antialiased" suppressHydrationWarning>
        {children}
        <Cursor />
      </body>
    </html>
  );
}
