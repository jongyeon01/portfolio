// 값은 전부 자리표시자(§10-2). 썸네일은 단일 placeholder.webp로 대체한다.
// 자리표시자를 2개 두는 이유: 1개면 컴팩트 행과 위치 카운터가 한 번도
// 렌더되지 않아 검증할 수 없다(§13.6 Phase 1 단서).
// 실제 값 확정 시 배열을 1개로 줄이면 n=1 규칙이 그대로 적용된다.

export type Project = {
  slug: string;
  title: string;
  year: string;
  role: string;
  stack: string[];
  description: string;
  thumbnail: string;
};

// projects[0]이 featured, 나머지는 컴팩트 행 — 플래그 필드 없이 순서로 판정
export const projects: Project[] = [
  {
    slug: "portfolio",
    title: "PORTFOLIO",
    year: "2025",
    role: "SOLO",
    stack: ["NEXT.JS", "GSAP", "TYPESCRIPT"],
    description:
      "스크롤 전체를 하나의 타임라인으로 다룬 포트폴리오. 가장 어려웠던 건 연출이 아니라, 모션을 껐을 때도 같은 정보가 남게 만드는 일이었습니다.",
    thumbnail: "/projects/placeholder.webp",
  },
  {
    slug: "resume",
    title: "RESUME",
    year: "2024",
    role: "SOLO",
    stack: ["NEXT.JS", "TAILWIND"],
    description: "읽는 순서를 강제하지 않는 단일 페이지 이력서.",
    thumbnail: "/projects/placeholder.webp",
  },
];
