// 값은 전부 자리표시자(§10-2). 스키마는 고정이므로 값만 교체하면 된다.
// Hero에는 이미지가 없다 — 타이포그래피 전용(§6.1)

// Hero 스테이트먼트: 한 줄이 한 요소. accent는 정확히 하나만(§13.8).
// charWidth = 그 줄의 **실측 평균 글자폭(em)**. 글자 수만으로 크기를 역산하면
// 글자마다 폭이 달라 줄 폭이 어긋난다 — 영문 시절 실측 799/1051/1087px로
// 첫 줄이 288px 짧았다. 공백은 한글 글자의 1/3 폭이라 특히 크게 빗나간다.
// **문구를 바꾸면 반드시 다시 잰다(§13.4 P24).**
// Black Han Sans 실측(1440px, letter-spacing -0.03em 포함):
// 한글 글자는 0.81em, 공백이 낀 줄은 7자 평균 0.73em이다.
// 추측값 0.97/0.87로 두면 --display-fill과 오차가 상쇄돼 실제 채움이
// 0.85가 아니라 0.71이 된다 — 두 값 다 뜻을 잃는다
export const statement = [
  { text: "움직임으로", charWidth: 0.81 },
  { text: "구조를 말하는", charWidth: 0.73 },
  { text: "인터페이스", accent: true, charWidth: 0.81 },
];

export const profile = {
  name: "JONGYEON",
  // Hero 라벨 전용. OG 카드는 name(JONGYEON)을 그대로 쓴다 — 여기 한글을
  // OG로 보내면 서브셋 TTF에 없는 글자라 리눅스 빌드에서만 두부가 된다
  nameKo: "김종연",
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
  // TODO(콘텐츠): 배포 URL 미정 — projects.ts의 resume Live 링크와 **같은 값**이
  // 들어가야 한다(둘 다 같은 사이트를 가리킨다). 한쪽만 고치면 어긋난다
  { label: "Resume", href: "https://example.com" },
] as const;
