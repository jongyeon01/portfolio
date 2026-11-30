import type { Metadata } from "next";
import { Schibsted_Grotesk, Black_Han_Sans } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";
import ScrollTopButton from "@/components/ScrollTopButton";
import { links, profile } from "@/data/profile";
import { SITE, siteUrl } from "@/lib/site";

// 영문 서체 — 사이트의 영문은 전부 Schibsted Grotesk 하나다(2026-11-30 확정, resume도 같은 서체).
// Syne의 소문자 g 꼬리가 소제목 크기에서 잘린 글자로 읽혀 교체했고, 같은 날 본문(Outfit)·
// 데이터(IBM Plex Mono) 티어까지 통일했다. 후보 비교 경위는 docs/history.md.
// 변수 이름은 서체와 무관한 --font-latin — 서체를 바꿀 때 이 로더만 고친다
// (단 PROJECT·CONTACT 라벨의 -ml 잉크 보정은 다시 잰다). 가변폰트라 weight 생략
const latin = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

// 한글 디스플레이 — 영문 디스플레이 서체는 라틴 전용이라 교체가 아니라 '추가'다(§13.2).
// 영문 티어(목록·상세 제목)는 계속 --font-display를 쓴다.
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

// 상세 라우트의 OG 이미지가 상대 경로라 기준 URL이 필요하다.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: SITE.name,
  description: SITE.description,
  // 정규 URL. www 유무·후행 슬래시·쿼리 파라미터로 같은 문서가 여러 주소를
  // 갖게 되면 크롤러가 색인을 나눠 잡는다 — metadataBase 기준의 상대 경로다.
  // 상세 라우트는 자기 generateMetadata가 각자 경로로 덮어쓴다
  alternates: { canonical: "/" },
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
  // Search Console 소유권 확인(HTML 태그 방식) — <meta name="google-site-verification">
  verification: { google: "F2W0gESLkRXhcEiQabYfJ8ctiCo3pCnfCmD5zA6rEIQ" },
};

/**
 * 구조화 데이터(§SEO). 검색엔진에게 **이 사이트의 주인이 누구인지**를 알린다 —
 * 흩어진 계정(GitHub·LinkedIn·Blog)을 `sameAs`로 묶으면 한 사람의 것으로
 * 인식되고, 이름 검색에서 사이트가 그 사람의 엔티티에 연결된다.
 * 개인 포트폴리오에서 구조화 데이터의 값어치는 대부분 여기서 나온다.
 *
 * **값을 여기 다시 타이핑하지 않는다** — profile.ts가 단일 출처다.
 * `nameKo`를 쓰는 건 이름 검색이 한글로 이뤄지기 때문이고, `name`(라틴)은
 * OG 서브셋 폰트 제약 때문에 존재하는 별개 값이다(핵심 원칙 참조).
 */
const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.nameKo,
  alternateName: profile.name,
  jobTitle: profile.role,
  // 소개 문구 단일 출처는 SITE(Hero intro 제거)
  description: SITE.description,
  url: siteUrl,
  sameAs: links.map((link) => link.href),
};

// 검색 결과의 사이트 이름(site name) 신호 — 구글의 1순위 출처다.
// 없으면 *.vercel.app 하위도메인이라 모체 브랜드 "Vercel"로 폴백한다(실제 발생)
const webSiteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE.name,
  url: siteUrl,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${latin.variable} ${blackHanSans.variable}`}
    >
      {/* 폰트 패밀리는 globals.css의 --font-sans가 지정한다(한글 폴백 포함) */}
      {/* 커서는 여기(layout)에 둔다 — 상세 라우트에도 링크가 있어 메인 전용인
          ScrollSmoother와 소비 범위가 다르다. fixed지만 body 직속이라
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
        {/* 구조화 데이터. next/script가 아니라 평범한 script 태그인 이유:
            application/ld+json은 실행되는 코드가 아니라 **읽히는 데이터**라
            로딩 전략이 필요 없고, 크롤러가 첫 HTML에서 바로 봐야 한다.
            dangerouslySetInnerHTML이 유일한 삽입 경로다(JSX가 문자열 자식을
            이스케이프해 JSON이 깨진다) — 값은 우리 데이터라 주입 위험이 없다 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteLd) }}
        />
        {/* **첫 페인트 전에 돌아야 하는 두 가지.** body의 첫 자식이라 콘텐츠
            마크업이 파싱되기 전에 실행된다 — React 이펙트로 미루면 늦는다.
            ① scrollRestoration을 manual로 못 박아 브라우저 스크롤 복원을 끈다.
               이펙트에서 걸면 복원 뒤라 늦다. 여기서 끄면 복원이 애초에
               일어나지 않는다. layout이라 상세 라우트도 덮는다.
            ② URL의 해시를 지운다. Hero 앵커(`#work`/`#contact`)와 상세의
               `/#work`는 **JS 없는 경로를 위해 href를 남겨 둔 것**이라(§6.1)
               핸들러가 붙기 전에 눌리면 네이티브 앵커가 그대로 발동해 주소에
               해시가 남는다. 파싱 중에 지우므로 브라우저의 프래그먼트 스크롤도
               발동하지 않아 ①의 "항상 Hero에서 시작"과 어긋나지 않는다. hashchange도 잡는 건
               같은 문서 안에서 뒤늦게 눌린 경우다. replaceState라 히스토리에
               항목이 쌓이지 않는다. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `history.scrollRestoration='manual';var s=function(){if(location.hash)history.replaceState(null,'',location.pathname+location.search)};s();addEventListener('hashchange',s)`,
          }}
        />
        {children}
        {/* 커서처럼 layout 마운트 — 상세 라우트에서도 최상단 이동이 필요하다 */}
        <ScrollTopButton />
        <Cursor />
      </body>
    </html>
  );
}
