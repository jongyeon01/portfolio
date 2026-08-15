/**
 * 사이트 레벨 상수 — 루트 layout과 상세 라우트의 metadata가 함께 쓴다.
 *
 * **왜 공유가 필요한가**: Next의 중첩 metadata는 `openGraph`·`twitter`를
 * 필드 단위로 **병합이 아니라 통째로 교체**한다(`generate-metadata.md` 참조).
 * 상세가 자기 `openGraph`를 선언하는 순간 루트의 `siteName`·`locale`이
 * 함께 사라지므로, 상세도 같은 값을 다시 줘야 한다 — 그 값을 여기 한 곳에 둔다.
 */
// **이름이 들어가야 한다(2026-08-10).** 예전 값은 "Portfolio | Frontend
// Developer" / "프론트엔드 개발자 포트폴리오"였는데, 채용 담당자가 검색하는
// 것은 사람 이름인데 제목에도 설명에도 이름이 없어 같은 문구를 쓰는 수천 개
// 포트폴리오와 구분되지 않았다. description은 검색 스니펫에 그대로 나가는
// 문장이라 13자로는 아무것도 전달하지 못한다
export const SITE = {
  name: "김종연 포트폴리오", // 2026-08-13 사용자 지정 — 's 표기 제거, 검색 사이트 이름과 통일
  description: "프론트엔드 개발자 김종연의 포트폴리오",
  locale: "ko_KR",
};

// Vercel이 프로덕션 도메인을 VERCEL_PROJECT_PRODUCTION_URL로 주입하므로
// .env도 대시보드 설정도 필요 없고, 커스텀 도메인을 붙여도 따라간다.
// layout(metadataBase)과 sitemap.ts가 함께 쓴다 — 절대 URL의 단일 출처.
export const siteUrl =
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

/**
 * OG 카드 전용 색.
 *
 * **여기에만 hex 리터럴이 사는 이유**: OG 카드는 satori가 빌드 시점에 굽는
 * 래스터라 Tailwind 유틸도 CSS 변수도 닿지 않는다 — 인라인 스타일의 리터럴
 * 값만 이해한다. 그래서 R1의 "색은 Tailwind 유틸로만" 규칙을 적용할 수 없다.
 *
 * 값은 `src/app/globals.css`의 `:root` 토큰을 그대로 옮긴 것이고,
 * **그쪽이 단일 출처다** — globals.css가 바뀌면 여기도 같이 바꾼다.
 * `.ts`에 두는 이유는 §9의 `--include=*.tsx` hex 검사가 실제 UI 파일에 대해
 * 계속 유효하게 남아야 하기 때문이다(예외를 UI로 새어 나가게 하지 않는다).
 */
export const OG_COLOR = {
  bg: "#121212", // --color-bg
  text: "#fafafa", // --color-text
  muted: "#828282", // --color-text-muted
  accent: "#e8863a", // --color-accent
};

// OG 표준 규격. opengraph-image.tsx가 `size`로도 내보내고 ImageResponse에도 넘긴다
export const OG_SIZE = { width: 1200, height: 630 };
