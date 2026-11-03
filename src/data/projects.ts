// 값은 전부 실데이터다(링크·썸네일·개요·body).
// 썸네일은 7MB대 원본 JPG다 — unoptimized라 그대로 나가니 webp 최적화가 남았다.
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
  /** 상세 본문 — 소제목(h2) + 문단 블록 */
  body: { title: string; content: string }[];
  links: { label: "Live" | "Repository"; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "stackd",
    title: "stackd",
    period: { start: "2026.08", end: "2026.09" },
    role: "SOLO",
    stack: [
      "Next.js 16 (App Router)",
      "TypeScript",
      "Tailwind CSS v4",
      "shadcn/ui",
      "Supabase(GitHub OAuth, PostgreSQL, RLS)",
      "GSAP",
      "React ViewTransition",
      "Vercel",
      "Sentry",
      "GA4",
      "Microsoft Clarity",
    ],
    thumbnail: "/thumbnail-stackd.jpg",
    overview:
      "AI 에이전트로 일하는 방식(상황, 단계, 도구)을 카드 한 장과 상세 페이지로 만들어 공유하고, 갤러리에서 다른 개발자의 예시를 보는 서비스",
    body: [
      {
        title: "왜 만들었나",
        content:
          "Claude Code, MCP, 에이전트 같은 도구는 이름은 다들 알지만, 실제로 어떤 순서로 엮어 쓰는지는 잘 보이지 않습니다. 처음 기획은 '내 AI 스택 목록 카드'였습니다. 그런데 Day 3에 다시 따져 보니 도구를 나열하는 것만으로는 '어떻게 쓰는지'가 전달되지 않았습니다. 그래서 카드 모델을 상황 + 순서 있는 워크플로우 단계로 바꾸고, 예시가 모이는 갤러리를 서비스의 핵심으로 다시 정의했습니다. 이 결정 때문에 원래 계획이던 '백엔드 없는 정적 서비스'를 접고 Supabase를 도입했습니다.",
      },
      {
        title: "애니메이션이 아니라 서버 리전이었다",
        content:
          "카드를 누르면 1초 가까이 화면이 멈췄을 때, 처음에는 새로 넣은 전환 애니메이션을 의심했습니다. 브라우저 쪽 지연이 0건인 것을 확인한 뒤 응답 헤더를 따라가 보니, 요청은 서울로 들어오는데 서버 함수는 미국에서 실행되고 있었습니다. 함수 리전을 서울로 옮기자 서버의 첫 응답이 최대 1.4초에서 0.14초 이내로 줄었습니다. 지연은 처음부터 있었고, 애니메이션이 생기면서 눈에 띄었을 뿐이었습니다.",
      },
      {
        title: "그만둘 기준부터 정했다",
        content:
          "출시 전에 그만둘 기준부터 정했습니다. 생성 전환율과 최소 표본 수를 런칭 전에 숫자로 못박았고, 표본이 모자라 판정을 미뤘을 때도 연장 기간의 규칙을 결과가 나오기 전에 미리 정했습니다. 방문자가 적으면 GA4 수치에 제 트래픽이 섞여 의미가 없어지기 때문에, 판정 지표는 제품 DB에서 저를 뺀 외부 작성자 수로 바꿨습니다.",
      },
    ],
    links: [
      { label: "Live", href: "https://stackd.kr" },
      { label: "Repository", href: "https://github.com/kjjyyy01/stackd" },
    ],
  },
  {
    slug: "scored",
    title: "scored",
    period: { start: "2026.08", end: "2026.09" },
    role: "SOLO",
    stack: ["NEXT.JS", "TYPESCRIPT", "TAILWINDCSS", "SHADCN/UI"],
    thumbnail: "/thumbnail-scored.jpg",
    overview:
      "터미널에서 명령어 한 줄을 실행하면 그날의 Claude Code 사용 기록을 스탯 카드와 등급으로 정리해 주는 서비스",
    body: [
      {
        title: "'업로드하지 않는다'를 데이터로 확인했다",
        content:
          "'업로드하지 않는다'는 약속을 설계가 아니라 실제로 나가는 데이터로 확인했습니다. 집계 결과는 서버로 전송되지 않는 URL의 # 뒤에 실었지만, 주소창 복사·오류 수집·행동 분석 도구로 새는 경로가 남아 있었습니다. 그래서 페이지에 들어오는 즉시 주소에서 데이터를 지우고, 오류 리포트에서는 # 뒤를 잘라내고, 분석 도구는 결과 페이지에서 아예 불러오지 않게 막았습니다.",
      },
      {
        title: "세션 수가 부풀던 이유",
        content:
          "가장 오래 붙잡은 건 '세션 하나 = 로그 파일 하나'라는 가정이 틀렸다는 점입니다. 대화를 이어서 하면 기존 기록이 새 파일로 통째 복제되기 때문에, 파일 수를 그대로 세면 프롬프트와 세션이 부풀었습니다. 프롬프트 고유 ID로 중복을 걸러내고, 다른 파일에 완전히 포함되는 파일은 세션 수에서 빼서 숫자를 실제 사용량에 맞췄습니다.",
      },
      {
        title: "연출은 하나만",
        content:
          "재미 요소는 결과 공개 연출 하나로 제한했습니다. '채점 중 → 숫자가 올라감 → 등급이 슬롯처럼 멈춤'으로 이어지는 연출인데, 처음 보는 사람과 공유 링크로 들어온 사람에게 같은 길이를 보여 주지 않도록 진입 경로에 따라 시간을 다르게 잡았습니다. 모션을 줄이도록 설정한 환경에서는 연출을 띄우지 않고 카드가 바로 나타나게 해서, 연출을 빼도 지표만으로 화면이 완결되게 했습니다.",
      },
    ],
    links: [
      { label: "Live", href: "https://scored.kr" },
      { label: "Repository", href: "https://github.com/kjjyyy01/scored" },
    ],
  },
];
