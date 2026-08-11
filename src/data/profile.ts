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
// 이건 GitHub·Blog와 동급이 아니라 ATS에 넣고 팀에 돌려야 하는 실물이라,
// 목록에 묻히면 한 번 더 찾게 만든다. 두 곳에 두면 중복이라 links에서 뺐다
// TODO(콘텐츠): 배포 URL 미정 — projects.ts의 resume Live 링크와 **같은 값**이
// 들어가야 한다(둘 다 같은 사이트를 가리킨다). 한쪽만 고치면 어긋난다
export const resumeUrl = "https://example.com";

// Contact 우측 정보 블록. 채용 담당자가 스크리닝에서 실제로 채우는 칸들이라
// 없으면 확인 메일이 한 번 더 오간다.
// **첫 줄과 둘째 줄을 나눈 것이 핵심이다** — 한 줄에 섞으면 "구직 중"이라는
// 가장 중요한 신호가 나열 속에 묻힌다. 채용 담당자는 첫 줄만 읽고 판단하고
// 나머지 사람은 둘째 줄에서 자기 자리를 찾는다.
// 항목을 넷보다 늘리지 않는다 — 더 나열하면 "무엇이든"과 같은 말이 되어
// 항목을 가르는 의미가 사라진다(그래서 "기타 질문"은 넣지 않았다)
export const availability = [
  { term: "채용", desc: "새로운 기회를 찾고 있습니다 · 즉시 가능" },
  { term: "그 외", desc: "협업 · 프로젝트 문의 · 커피챗도 환영합니다" },
  { term: "지역", desc: "서울 · 원격 협의" },
  { term: "회신", desc: "보통 24시간 내" },
] as const;
