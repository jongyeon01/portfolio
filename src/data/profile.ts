// 값은 실데이터다. 스키마는 고정이라 값만 바꾸면 된다.
// **Hero에 프로필 사진이 생겼다(2026-08-11)** — "타이포그래피 전용"은 폐기됐다.
// 경로는 데이터가 아니라 마크업이 갖는다(`public/profile.webp`, 소비자 한 곳)

// Hero 스테이트먼트: 한 줄이 한 요소. accent는 정확히 하나만(§13.8).
// charWidth = 그 줄의 **실측 평균 글자폭(em)**. 글자 수만으로 크기를 역산하면
// 글자마다 폭이 달라 줄 폭이 어긋난다 — 영문 시절 실측 799/1051/1087px로
// 첫 줄이 288px 짧았다. 공백은 한글 글자의 1/3 폭이라 특히 크게 빗나간다.
// **문구를 바꾸면 반드시 다시 잰다(§13.4 P24).**
// Black Han Sans 실측(1440px, letter-spacing 포함, 2026-11-22 2줄 문구):
// 줄별 렌더 폭 ÷ 글자 수 — 0.68 / 0.70em.
// 추측값 0.97/0.87로 두면 --text-scale과 오차가 상쇄돼 실제 채움이
// 0.85가 아니라 0.71이 된다 — 두 값 다 뜻을 잃는다
// accent = 그 줄에서 accent색을 입힐 단어(2026-11-07 줄 단위 → 단어 단위)
export const statement = [
  { text: "불편함을 발견하고,", accent: "불편함", charWidth: 0.68 },
  { text: "제품으로 해결합니다.", accent: "제품", charWidth: 0.7 },
];

// 줄을 [앞, accent 단어, 뒤]로 쪼갠다 — Hero·OG 공용
export function splitAccent({ text, accent }: { text: string; accent: string }) {
  const at = text.indexOf(accent);
  if (at < 0) return [text, "", ""] as const;
  return [text.slice(0, at), accent, text.slice(at + accent.length)] as const;
}

export const profile = {
  name: "JONGYEON",
  // Hero 라벨 전용. OG 카드는 name(JONGYEON)을 그대로 쓴다 — 여기 한글을
  // OG로 보내면 서브셋 TTF에 없는 글자라 리눅스 빌드에서만 두부가 된다
  nameKo: "김종연",
  role: "PRODUCT ENGINEER",
  email: "somaindev@gmail.com",
};

// label → 아이콘 매핑은 Contact가 담당한다(resume Footer 패턴).
// as const로 label을 리터럴 유니온으로 좁혀, 아이콘을 빠뜨린 링크가
// 런타임 크래시가 아니라 빌드 에러로 잡히게 한다
export const links = [
  { label: "GitHub", href: "https://github.com/jongyeon01" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/%EC%A2%85%EC%97%B0-%EA%B9%80-a02aa2327" },
  { label: "Blog", href: "https://velog.io/@kjjyyy01" },
  { label: "Threads", href: "https://www.threads.com/@soma.in.dev" },
] as const;

// 이력서 — 웹 이력서라 라벨에 PDF를 붙이지 않는다
export const resumeUrl = "https://jongyeon-resume.vercel.app";

// Contact 콘텐츠(2026-08-11, 사용자 제공 시안 — 1열 재편).
// 구직 상태 오버라인(2026-08-12, 시안 A — 제목 위 eyebrow).
// **구직중이라 OPEN + accent다(2026-10-22 전환, 사용자 지시).**
// 구직을 멈추면 아래 두 줄을 맞바꾼다 — open이 색까지 정한다(Contact가
// open이면 accent, 아니면 muted로 렌더). 시안의 초록은 팔레트(흑·백·오렌지)에
// 없어 쓰지 않는다. accent 예산(§13.8)은 open일 때 라벨·COPY와 합쳐 3으로 상한
export const workStatus = { open: true, label: "OPEN TO WORK" } as const;
// export const workStatus = { open: false, label: "NOT OPEN TO WORK — 아직 구직 중이 아닙니다" } as const;

// Hero 하단 STACK — 주 기술스택. 프로젝트 stack과 별개다(2026-11-04 분리)
export const skills = [
  "CLAUDE CODE",
  "NEXT.JS",
  "TYPESCRIPT",
  "TAILWINDCSS",
  "SHADCN/UI",
  "SUPABASE",
  "NODE.JS/EXPRESS",
  "POSTGRESQL (AWS RDS)",
];

// 제목 바로 아래 초대 문구 — 행동(COPY EMAIL) 전에 읽는 판단 재료
export const contactTagline = "협업 · 프로젝트 문의 · 커피챗 환영합니다";

// Hero CTA 옆 안내 — 보완이 끝나면 빈 문자열로 두면 사라진다
export const wipNotice = "아직 보완하고 있는 포트폴리오입니다. 감안하고 봐 주시면 감사하겠습니다.";

// 하단 링크 행 우측의 term-값 쌍(위치·회신) — 스크리닝에서 실제로 채우는 칸.
// 항목을 늘리면 한 줄 메타가 감긴다 — 둘이 상한이다
export const contactMeta = [
  { term: "위치", desc: "서울 · 원격 가능" },
  { term: "회신", desc: "1시간 이내" },
] as const;
