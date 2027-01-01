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
    "직접 경험한 문제에서 출발해 기획부터 출시·운영까지 제품으로 구현하고, 사용자 경험과 데이터로 그 가치를 검증해 나가는 프로덕트 엔지니어입니다.",
};

export const about = {
  heading: "직접 경험하고 관찰한 작은 불편함에서 출발합니다",
  lead: "비어 있는 반 칸을 제품으로 채우는 엔지니어.",
  story: [
    "발견한 문제를 기획하고, 구현하고, 실제로 사용할 수 있는 제품으로 세상에 내놓습니다.",
    "하지만 출시는 해결의 증명이 아닙니다. 실제 사용자의 경험과 데이터로 가치를 확인하고, 기대와 다른 결과도 기록하며 다음 선택에 반영합니다.",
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
  heading: ["함께 풀 문제를", "들려주세요"],
  text: "협업, 프로젝트 문의, 커피챗을 환영합니다.",
  /** 구직을 멈추면 빈 문자열로 둔다 */
  status: "Open to work",
  meta: [
    { term: "위치", desc: "서울 · 원격 가능" },
    { term: "회신", desc: "하루 이내" },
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
