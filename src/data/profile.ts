// 브랜드 문장은 bankan-brand/guidelines/BRAND.md의 공식 문안이다. 임의로 고치지 않는다
export const profile = {
  name: "김종연",
  nameEn: "JONGYEON",
  role: "Product Engineer",
  /** 비어 있으면 Contact의 이메일 복사 버튼이 나오지 않는다 */
  email: "me@jongyeon.dev",
  resumeUrl: "https://jongyeon-resume.vercel.app",
  /** 줄 단위로 나눠 둔다 */
  slogan: ["불편함을 발견하고,", "제품으로 해결합니다."],
  positioning:
    "문제를 스스로 발견하고, 제품으로 해결하며, 사용자 경험과 데이터로 그 가치를 검증하는 프로덕트 엔지니어입니다.",
};

export const about = {
  heading: "일상 속 작은 불편함을 당연하게 여기지 않습니다",
  lead: "비어 있는 반 칸을 제품으로 채우는 엔지니어.",
  story: [
    "의도한 경험과 실제 사용자 경험 사이의 반 칸을 발견하고, 문제의 본질을 탐구합니다.",
    "더 나은 해결책을 실제 제품으로 구현하며, 사용자 경험과 데이터를 통해 그 가치를 검증하고 개선합니다.",
  ],
};

export const principles = {
  heading: ["말보다 제품과 결과로", "신뢰를 쌓습니다"],
  items: [
    { title: "Start with Problems", text: "모든 시작은 문제에서부터." },
    { title: "Pursue the Essence", text: "현상보다 본질에 집중합니다." },
    {
      title: "Build to Solve",
      text: "만들기 위해서가 아닌, 해결하기 위해 만듭니다.",
    },
    {
      title: "Evidence over Assumptions",
      text: "추측보다 근거로 판단합니다.",
    },
  ],
};

export const contact = {
  /** 초안. 6단계에서 확정한다 */
  heading: ["함께 풀 문제를", "들려주세요"],
  text: "협업, 프로젝트 문의, 커피챗을 환영합니다.",
  /** 구직을 멈추면 빈 문자열로 둔다 */
  status: "Open to work",
  meta: [
    { term: "위치", desc: "서울 · 원격 가능" },
    { term: "회신", desc: "1시간 이내" },
  ],
};

export const links = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/%EC%A2%85%EC%97%B0-%EA%B9%80-a02aa2327",
  },
  { label: "GitHub", href: "https://github.com/jongyeon01" },
  { label: "Velog", href: "https://velog.io/@kjjyyy01" },
  { label: "Threads", href: "https://www.threads.com/@bankan.in.dev" },
];
