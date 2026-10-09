// 값은 전부 자리표시자(§10-2). 썸네일은 연출 검증용 테스트 이미지다 —
// 실제 콘텐츠 확정 시 webp로 사전 최적화해 교체한다(§6.0: unoptimized라 원본이 그대로 나간다).
// 자리표시자를 2개 두는 이유: 1개면 위치 카운터(Phase 4)가 한 번도 렌더되지
// 않아 검증할 수 없다(§13.6). 실제 값 확정 시 배열을 줄이면 된다.
//
// 메인 목록은 period·title·thumbnail만 쓴다(R8, §13.6).
// 나머지는 전부 상세 페이지(§6.4) 전용이다.

export type Project = {
  slug: string;
  title: string;
  /** end를 비우면 진행 중 — `2025.03 – 현재`로 렌더된다 */
  period: { start: string; end?: string };
  role: string;
  stack: string[];
  /** 메인 목록의 대표 이미지이자 상세 히어로. 두 곳의 src가 같아야
   *  Phase 4의 Flip 전환에서 이미지가 튀지 않는다(§6.2) */
  thumbnail: string;
  overview: string;
  body: string[];
  links: { label: "Live" | "Repository"; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "stackd",
    title: "stackd",
    period: { start: "2026.08", end: "2026.09" },
    role: "SOLO",
    stack: ["NEXT.JS", "TYPESCRIPT", "TAILWINDCSS", "SHADCN/UI"],
    thumbnail: "/thumbnail-stackd.jpg",
    overview: "실제 개발자들이 어떤 상황에서, 어떤 순서로 도구를 쓰는지 워크플로우를 카드 한 장으로 공유하는 서비스.",
    body: [
      "스크롤을 애니메이션의 트리거가 아니라 재생 헤드로 다뤘습니다. 사용자가 속도를 지배하므로 어느 지점에서 멈춰도 화면이 완결된 상태여야 했고, 그래서 모든 구간을 '중간에 멈춰도 읽히는가'로 검사했습니다.",
      "가장 많이 고쳐 쓴 부분은 모션을 줄인 환경 대응입니다. 핀과 스크럽을 걷어내는 것만으로는 부족했고, 초기 상태를 CSS가 아니라 GSAP이 잡게 바꾼 뒤에야 요소가 영영 보이지 않는 경우가 사라졌습니다.",
      "타이포그래피는 컨테이너 폭에서 크기를 역산합니다. 문자열마다 값을 손으로 맞추는 대신 글자 수로 계산해, 문구가 바뀌어도 다시 조정할 일이 없습니다.",
    ],
    links: [
      { label: "Live", href: "https://example.com" },
      { label: "Repository", href: "https://github.com/kjjyyy01/portfolio" },
    ],
  },
  {
    slug: "scored",
    title: "scored",
    period: { start: "2026.08", end: "2026.09" },
    role: "SOLO",
    stack: ["NEXT.JS", "TYPESCRIPT", "TAILWINDCSS", "SHADCN/UI"],
    thumbnail: "/thumbnail-scored.jpg",
    overview: "읽는 순서를 강제하지 않는 단일 페이지 이력서.",
    body: [
      "이력서는 위에서 아래로 읽히지 않습니다. 채용 담당자는 관심 있는 항목으로 바로 뜁니다. 그래서 섹션마다 독립적으로 완결되게 만들고, 앞을 읽어야 이해되는 문장을 없앴습니다.",
      "색 토큰을 여섯 개로 묶어 두었더니 이후 포트폴리오와 시각적으로 통일하는 데 그대로 재사용할 수 있었습니다.",
    ],
    links: [
      { label: "Live", href: "https://example.com" },
      { label: "Repository", href: "https://github.com/kjjyyy01/portfolio" },
    ],
  },
];
