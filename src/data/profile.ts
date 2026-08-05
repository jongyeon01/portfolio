// 값은 전부 자리표시자(§10-2). 스키마는 고정이므로 값만 교체하면 된다.
// Hero에는 이미지가 없다 — 타이포그래피 전용(§6.1)

// Hero 스테이트먼트: 한 줄이 한 요소. accent는 정확히 하나만(§13.8)
export const statement = [{ text: "I BUILD" }, { text: "INTERFACES", accent: true }, { text: "THAT MOVE" }];

export const profile = {
  name: "JONGYEON",
  role: "FRONTEND DEVELOPER",
  // 한글은 본문 티어에만(§13.2)
  intro:
    "스크롤과 모션으로 구조를 설명하는 웹 인터페이스를 만듭니다. 화면이 어떻게 움직이는지가 곧 정보라고 생각합니다.",
  email: "tyjysong0712@gmail.com",
};

// label → 아이콘 매핑은 Contact가 담당한다(resume Footer 패턴).
// as const로 label을 리터럴 유니온으로 좁혀, 아이콘을 빠뜨린 링크가
// 런타임 크래시가 아니라 빌드 에러로 잡히게 한다
export const links = [
  { label: "GitHub", href: "https://github.com/kjjyyy01" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/%EC%A2%85%EC%97%B0-%EA%B9%80-a02aa2327/" },
  { label: "Blog", href: "https://velog.io/@kjjyyy01" },
] as const;
