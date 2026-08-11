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
  name: "김종연's Portfolio",
  description: "프론트엔드 개발자 김종연의 포트폴리오",
  locale: "ko_KR",
};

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
  bg: "#000000", // --color-bg
  text: "#f0f0f0", // --color-text
  muted: "#757575", // --color-text-muted
  accent: "#f17400", // --color-accent
};

// OG 표준 규격. opengraph-image.tsx가 `size`로도 내보내고 ImageResponse에도 넘긴다
export const OG_SIZE = { width: 1200, height: 630 };
