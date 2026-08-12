// 값은 전부 자리표시자(§10-2). 스키마는 고정이므로 값만 교체하면 된다.
// **Hero에 프로필 사진이 생겼다(2026-08-11)** — "타이포그래피 전용"은 폐기됐다.
// 경로는 데이터가 아니라 마크업이 갖는다(`public/profile.webp`, 소비자 한 곳)

// Hero 스테이트먼트: 한 줄이 한 요소. accent는 정확히 하나만(§13.8).
// charWidth = 그 줄의 **실측 평균 글자폭(em)**. 글자 수만으로 크기를 역산하면
// 글자마다 폭이 달라 줄 폭이 어긋난다 — 영문 시절 실측 799/1051/1087px로
// 첫 줄이 288px 짧았다. 공백은 한글 글자의 1/3 폭이라 특히 크게 빗나간다.
// **문구를 바꾸면 반드시 다시 잰다(§13.4 P24).**
// Black Han Sans 실측(1440px, letter-spacing -0.03em 포함):
// 한글 글자는 0.81em, 공백이 낀 줄은 7자 평균 0.73em이다.
// 추측값 0.97/0.87로 두면 --text-scale과 오차가 상쇄돼 실제 채움이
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
] as const;

// 이력서는 링크 목록에서 **버튼으로 승격했다**(2026-08-10). 채용 담당자에게
// 이건 GitHub·Blog와 동급이 아니라 곧장 열어 보는 서류라, 목록에 묻히면
// 한 번 더 찾게 만든다. 두 곳에 두면 중복이라 links에서 뺐다.
// **PDF가 아니라 웹 이력서다(2026-08-11).** 라벨이 오래 `RESUME (PDF)`였는데
// 목적지는 처음부터 Next.js 사이트라 라벨이 거짓말이었다 — 라벨 쪽을 고쳤다.
// PDF로 가려면 파일을 public/에 두고 라벨을 되돌린다. **그때도 외부 URL로는
// 안 된다** — `download` 속성은 동일 출처에서만 동작하고 크로스 오리진이면
// 브라우저가 조용히 무시하고 그냥 이동한다.
// **projects.ts의 resume Live와 같은 값이어야 한다** — 같은 사이트라
// 한쪽만 고치면 어긋난다
export const resumeUrl = "https://resume-gold-seven-74.vercel.app/";

// Contact 콘텐츠(2026-08-11, 사용자 제공 시안 — 1열 재편).
// 구직 상태 오버라인(2026-08-12, 시안 A — 제목 위 eyebrow).
// **아직 구직 전이라 부정문 + 회색(text-muted)이다(사용자 지시).**
// 구직을 시작하면 아래 두 줄을 맞바꾼다 — open이 색까지 정한다(Contact가
// open이면 accent, 아니면 muted로 렌더). 시안의 초록은 팔레트(흑·백·오렌지)에
// 없어 쓰지 않는다. accent 예산(§13.8)은 open일 때 라벨·COPY와 합쳐 3으로 상한
export const workStatus = { open: false, label: "NOT OPEN TO WORK — 아직 구직 중이 아닙니다" } as const;
// export const workStatus = { open: true, label: "OPEN TO WORK — 즉시 합류 가능" } as const;

// 제목 바로 아래 초대 문구 — 행동(COPY EMAIL) 전에 읽는 판단 재료
export const contactTagline = "협업 · 프로젝트 문의 · 커피챗 환영합니다";

// 하단 링크 행 우측의 term-값 쌍(위치·회신) — 스크리닝에서 실제로 채우는 칸.
// 항목을 늘리면 한 줄 메타가 감긴다 — 둘이 상한이다
export const contactMeta = [
  { term: "위치", desc: "서울 · 원격 가능" },
  { term: "회신", desc: "보통 24시간 내" },
] as const;
