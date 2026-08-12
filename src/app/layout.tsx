import type { Metadata } from "next";
import { Syne, Outfit, IBM_Plex_Mono, Black_Han_Sans } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";
import ScrollTopButton from "@/components/ScrollTopButton";
import { links, profile } from "@/data/profile";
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
const siteUrl =
  // ① 명시 설정이 언제나 이긴다. **Vercel 밖(Netlify·Cloudflare·자체 서버)으로
  //    옮기면 아래 ②가 비어 localhost로 굳어 canonical·OG가 통째로 깨진다** —
  //    그때 배포처에 이 변수 하나만 넣으면 된다. 커스텀 도메인을 Vercel에서
  //    쓰더라도 ②가 프로젝트 기본 도메인을 줄 수 있으니 여기로 못 박는다
  process.env.NEXT_PUBLIC_SITE_URL ||
  // ② Vercel이 프로덕션 도메인을 자동 주입한다(.env도 대시보드 설정도 불필요).
  //    프리뷰 배포에서도 프로덕션 도메인이 들어와 OG 링크가 한곳을 가리킨다
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : // ③ 로컬 개발
      "http://localhost:3000");

// **조용히 깨지는 것을 막는다.** canonical이 localhost로 나가면 화면은 멀쩡하고
// 크롤러만 잘못된 주소를 받아 색인이 어긋난다 — 몇 달 뒤에야 드러나는 종류의
// 사고라 빌드 로그에 남긴다. throw하지 않는 이유는 로컬 `npm run build`도
// production 모드라 개발 흐름이 막히기 때문이다
if (
  process.env.NODE_ENV === "production" &&
  siteUrl.startsWith("http://localhost")
) {
  console.warn(
    "[SEO] siteUrl이 localhost다 — canonical·OG·JSON-LD가 전부 잘못된 주소로 나간다. " +
      "배포처에 NEXT_PUBLIC_SITE_URL을 설정하라(예: https://example.com).",
  );
}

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
  description: profile.intro,
  url: siteUrl,
  sameAs: links.map((link) => link.href),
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
        {/* 구조화 데이터. next/script가 아니라 평범한 script 태그인 이유:
            application/ld+json은 실행되는 코드가 아니라 **읽히는 데이터**라
            로딩 전략이 필요 없고, 크롤러가 첫 HTML에서 바로 봐야 한다.
            dangerouslySetInnerHTML이 유일한 삽입 경로다(JSX가 문자열 자식을
            이스케이프해 JSON이 깨진다) — 값은 우리 데이터라 주입 위험이 없다 */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        {/* **첫 페인트 전에 돌아야 하는 두 가지.** body의 첫 자식이라 #preloader
            마크업이 파싱되기 전에 실행된다 — React 이펙트로 미루면 늦는다.
            ① 이번 세션에 프리로더를 이미 봤으면 body에 data-preloaded를 세운다.
               globals.css가 그 표식으로 #preloader를 display:none 하므로 커튼이
               한 프레임도 안 그려진다. 하이드레이션 뒤에 JS로 숨기면 커튼이
               번쩍인다(K14와 같은 이유). 표식을 html이 아니라 **body**에 두는 건
               body에만 suppressHydrationWarning이 걸려 있어서다 — html로 올리면
               억제 범위를 넓혀야 한다.
            ② scrollRestoration을 manual로 못 박아 브라우저 스크롤 복원을 끈다.
               예전엔 Preloader 이펙트에서 걸었는데 그건 복원 뒤라 늦다. 여기서
               끄면 복원이 애초에 일어나지 않는다. layout이라 상세 라우트도 덮는다.
            ③ URL의 해시를 지운다. Hero 앵커(`#work`/`#contact`)와 상세의
               `/#work`는 **JS 없는 경로를 위해 href를 남겨 둔 것**이라(§6.1)
               핸들러가 붙기 전에 눌리면 네이티브 앵커가 그대로 발동해 주소에
               해시가 남는다 — 커튼을 건너뛰는 재방문에서는 그 창이 특히 넓다.
               파싱 중에 지우므로 브라우저의 프래그먼트 스크롤도 발동하지 않아
               ②의 "항상 Hero에서 시작"과 어긋나지 않는다. hashchange도 잡는 건
               같은 문서 안에서 뒤늦게 눌린 경우다. replaceState라 히스토리에
               항목이 쌓이지 않는다.
            플래그는 '읽고 없으면 즉시 쓴다' — 프리로더가 끝날 때 쓰면 도중에
            새로고침한 사람이 커튼을 영영 다시 본다.
            sessionStorage는 프라이빗 모드·쿠키 차단에서 throw하므로 감싸고,
            실패하면 첫 방문으로 떨어진다(커튼이 보이는 쪽이 안전한 기본값) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `history.scrollRestoration='manual';var s=function(){if(location.hash)history.replaceState(null,'',location.pathname+location.search)};s();addEventListener('hashchange',s);try{var k='preloaded';if(sessionStorage.getItem(k))document.body.dataset[k]='';else sessionStorage.setItem(k,'1')}catch(e){}`,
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
