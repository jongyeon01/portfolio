import type { StaticImageData } from "next/image";
import stackdGallery from "@/assets/projects/stackd/gallery.png";
import stackdWorkflowCard from "@/assets/projects/stackd/workflow-card.png";

// 값은 전부 실데이터다(링크·썸네일·개요·body).
// 썸네일은 7MB대 원본 JPG다 — unoptimized라 그대로 나가니 webp 최적화가 남았다.
//
// 메인 목록은 period·role·title·thumbnail·overview·summary를 쓴다
// (2026-11-04 Editorial Case Study 전환으로 R8 확대). stack도 목록 전용(앞 4개),
// techStack·body·features·links는 상세 전용.
//
// 상세 본문은 고정 6장이다(2026-11-25, 사용자 시안) — 순서·제목·질문은 SECTIONS가 갖고,
// 프로젝트는 장마다 글만 채운다. 그림은 Solution 장의 features 카드뿐이다.
// 그림 파일은 src/assets/projects/<slug>/에 두고 import해 image에 넣는다
// (크기는 빌드가 읽고 해시 URL로 영구 캐시된다 — public/에 두면 두 벌 배포된다).
// image를 비워 두면 카드에 아이콘과 alt가 자리 문구로 뜬다.

/** 상세 본문 6장 — 번호·영문 제목·질문 */
export const SECTIONS = [
  { key: "overview", title: "Overview", question: "어떤 제품을 만들었는가?" },
  { key: "problem", title: "Problem", question: "왜 이 제품을 만들었는가?" },
  { key: "solution", title: "Solution", question: "어떻게 문제를 해결했는가?" },
  { key: "engineering", title: "Engineering", question: "어떤 기술적 판단을 내렸는가?" },
  { key: "result", title: "Result", question: "실제로 무엇이 달라졌는가?" },
  { key: "learnings", title: "Learnings", question: "무엇을 배웠는가?" },
] as const;

export type SectionKey = (typeof SECTIONS)[number]["key"];

/** Overview 장 — 세 주제(글) + Core Features 카드 그리드(2열) */
export type Overview = {
  product: string;
  target: string;
  value: string;
  features: { icon: FeatureIcon; title: string; description: string }[];
};

/** 아이콘은 이름만 — project가 서버 페이지에서 클라이언트 컴포넌트로 넘어가
 *  함수(아이콘 컴포넌트)는 직렬화되지 않는다. 매핑은 ProjectDetail의 featureIcons */
export type FeatureIcon =
  | "grid"
  | "workflow"
  | "layers"
  | "share"
  | "terminal"
  | "chart"
  | "messages"
  | "shield"
  | "plus";

/** 장 안의 항목 — 소제목(h3, 선택) + 글머리 목록 */
export type Block = { heading?: string; points: string[] };

/** 아키텍처 개념도의 상자 — 이름 + 역할(선택) */
export type ArchNode = { name: string; role?: string };

/** Engineering 장 — 개념도(위 → 핵심 → 아래 갈래) + 설계 결정 + 구현(핵심 기능·Technical Challenges) */
export type Engineering = {
  architecture: { top: ArchNode; edge?: string; core: ArchNode; children: ArchNode[] };
  decisions: Block[];
  /** 핵심 기능 구현 */
  implementation: Block[];
  /** 문제 → 원인 → 해결 */
  challenges: Block[];
};

/** Solution 장 핵심 기능 카드 — image 없으면 alt가 자리 문구 */
export type Shot = { image?: StaticImageData; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** end를 비우면 진행 중 — `2025.03 – 현재`로 렌더된다 */
  period: { start: string; end?: string };
  role: string;
  /** 홈 목록 핵심 기술 — 앞 4개만 렌더(순서가 우선순위) */
  stack: string[];
  /** 상세 머리의 카테고리별 기술 스택 */
  techStack: { category: string; items: string[] }[];
  /** 메인 목록의 대표 이미지이자 상세 히어로. 두 곳의 src가 같아야
   *  Phase 4의 Flip 전환에서 이미지가 튀지 않는다(§6.2) */
  thumbnail: string;
  overview: string;
  /** 목록 케이스 요약 — 사진 옆에 늘 노출(문제·해결·성과 한 줄씩) */
  summary: { problem: string; solution: string; result: string };
  /** 상세 본문 — SECTIONS 6장 전부를 채운다(빠지면 빌드가 깨진다).
   *  Overview(주제·기능 카드)와 Engineering(개념도·카드)만 모양이 다르다 */
  body: Record<Exclude<SectionKey, "overview" | "engineering">, Block[]> & {
    overview: Overview;
    engineering: Engineering;
  };
  /** Solution 장 핵심 기능 카드(2열) */
  features: Shot[];
  links: { label: "Live" | "Repository"; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "stackd",
    title: "stackd",
    period: { start: "2026.08.12", end: "2026.09.10" },
    role: "SOLO",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    techStack: [
      {
        category: "Frontend",
        items: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "GSAP", "React ViewTransition"],
      },
      {
        category: "Backend & Security",
        items: ["Supabase", "GitHub OAuth", "RLS"],
      },
      {
        category: "Deployment & Monitoring",
        items: ["Vercel", "Sentry"],
      },
      {
        category: "Product Analytics",
        items: ["GA4", "Microsoft Clarity"],
      },
    ],
    thumbnail: "/thumbnail-stackd.png",
    overview:
      "AI 에이전트로 일하는 방식(상황, 단계, 도구)을 카드 한 장과 상세 페이지로 만들어 공유하고, 갤러리에서 다른 개발자의 예시를 보는 서비스",
    // 초안 — body에서 뽑은 문장. 사용자가 교체 예정
    summary: {
      problem: "도구는 이름은 SNS에서 자주 소개되어 알지만, 실제로 어떻게 조합해서 쓰는지는 잘 소개되지 않는다.",
      solution: "상황 + 순서 있는 워크플로우 카드로 설계하고, 예시가 모이는 갤러리를 서비스의 핵심으로 뒀습니다.",
      result:
        "개발자가 자기 워크플로우를 카드 한 장으로 만들어 링크로 공유하고, 탐색에서 다른 개발자의 조합을 찾아볼 수 있게 됐습니다.",
    },
    body: {
      // Core Features 문구는 사용자 시안(2026-11-30)
      overview: {
        product:
          "AI 에이전트로 일하는 방식(상황, 단계, 도구)을 카드 한 장과 상세 페이지로 만들어 공유하고, 갤러리에서 다른 개발자의 예시를 보는 서비스입니다.",
        target: "AI 에이전트를 활용해 개발하며, 다른 개발자의 AI 활용 방식과 도구 조합을 참고하고 싶은 개발자입니다.",
        value: "개발자 개인의 AI 활용 경험을 다른 개발자도 참고하고 활용할 수 있는 지식으로 전환합니다.",
        features: [
          { icon: "plus", title: "워크플로우 생성", description: "작업 상황, 단계, 도구를 체계적으로 구성" },
          { icon: "layers", title: "워크플로우 시각화", description: "코딩 에이전트 작업 과정을 직관적인 카드로 표현" },
          { icon: "grid", title: "워크플로우 탐색", description: "다른 개발자의 코딩 에이전트 활용 방식 발견" },
          { icon: "share", title: "워크플로우 공유", description: "개인의 코딩 에이전트 활용 경험 공유" },
        ],
      },
      problem: [
        {
          points: [
            "Skills, Plugins, MCP 같은 도구는 이름은 다들 알지만, 실제로 어떻게 조합해서 쓰는지는 잘 소개되지 않는다.",
            "처음 기획은 '내 AI 스택 목록 카드'였습니다. 그런데 Day 3에 다시 따져 보니 도구를 나열하는 것만으로는 '어떻게 쓰는지'가 전달되지 않았습니다.",
            // 타깃은 Overview Target으로 옮겼다(2026-11-30). 출처: stackd 레포 docs/day1-decisions.md, docs/kill-criteria-verdict.md:15-20(판정 기준)
          ],
        },
      ],
      solution: [
        {
          points: [
            "그래서 카드 모델을 상황 + 순서 있는 워크플로우 단계로 바꾸고, 예시가 모이는 갤러리를 서비스의 핵심으로 다시 정의했습니다.",
          ],
        },
      ],
      engineering: {
        architecture: {
          top: { name: "User / Browser" },
          core: { name: "Next.js Application", role: "Vercel" },
          children: [
            { name: "Supabase", role: "Database / Auth(GitHub OAuth)" },
            { name: "Sentry", role: "Monitoring" },
            { name: "GA4 / Clarity", role: "Analytics" },
          ],
        },
        decisions: [
          {
            heading: "정적 서비스 대신 Supabase로 데이터 분리",
            points: [
              "갤러리에 다른 사람의 카드가 쌓여야 해서, 원래 계획이던 '백엔드 없는 정적 서비스'를 접고 Supabase를 도입했습니다.",
            ],
          },
          {
            // 출처: stackd 레포 docs/day3-mvp-spec.md 제품 한 줄·'Day 1 대비 변경' 표·핵심 플로우(초안 보존)·F-001(GitHub 핸들 자동)
            heading: "만들기·보기는 로그인 없이, 저장할 때만 GitHub 로그인",
            points: [
              "카드 만들기와 보기는 로그인 없이 열어 두고, 카드를 저장할 때만 GitHub 로그인을 요구했습니다. 로그인하는 동안 작성 중인 초안은 보존됩니다.",
              "작성자 이름은 따로 입력받지 않고 GitHub 핸들을 그대로 썼습니다.",
            ],
          },
        ],
        implementation: [
          {
            heading: "신고·문의를 처리하는 관리자 화면(/admin)",
            points: [
              "누구나 카드를 공개할 수 있는 갤러리라서 부적절한 카드를 내릴 수단이 필요했습니다. 그래서 신고·문의·피드백을 한 화면에서 보고, 처리 완료와 카드 숨김까지 할 수 있는 관리자 화면을 만들었습니다.",
              "관리자 판별은 환경 변수의 허용 목록으로 하고, 값이 비어 있으면 아무도 통과하지 못하게(fail-closed) 했습니다. 페이지뿐 아니라 서버 액션에서도 매번 다시 확인하고, 관리자가 아니면 로그인 유도 없이 404를 돌려 화면이 있다는 사실 자체를 숨겼습니다.",
              "비공개·숨김 카드도 보고 판단해야 해서 이 화면에서만 RLS를 우회하는 service role로 조회했습니다. 카드를 숨길 때는 1~200자 사유를 필수로 받아 기록을 남겼습니다.",
            ],
          },
        ],
        challenges: [
          {
            heading: "카드 클릭 후 1초 동안 반응이 없던 문제: 원인은 코드가 아니라 리전",
            points: [
              "클릭부터 화면 전환까지 871~1,371ms가 걸렸지만 longtask는 0건이어서 클라이언트 문제는 아니었습니다. 응답 헤더 x-vercel-id: icn1::iad1을 확인하니, 엣지는 인천인데 서버 함수는 미국 버지니아(Vercel 기본값)에서 돌고 있었습니다.",
              "함수 리전을 서울(icn1)로 지정해 TTFB를 574~1,402ms에서 133~138ms로 줄였습니다. 추가 비용은 없었습니다. 전환 애니메이션은 새 페이지가 도착한 뒤에 시작되는 구조라서, Day 6부터 있던 지연이 애니메이션 때문에 눈에 띄게 된 것이었습니다.",
            ],
          },
          {
            heading: "조회 실패가 '신고 0건'으로 보이던 버그",
            points: [
              "조회가 실패해도 화면에는 '신고 0건'으로 보이던 버그를 리뷰에서 찾았습니다. 에러를 읽지 않으면 장애가 빈 목록으로 위장되기 때문에, 실패는 실패로 표시하도록 고쳤습니다.",
            ],
          },
        ],
      },
      result: [
        {
          heading: "런칭 후 지표",
          points: [
            "런칭 후 약 한 달(9/10~10/12) 동안 방문자는 59명, 외부 사용자가 만든 카드는 0장이었습니다. 미리 정한 규칙으로는 '중단'입니다.",
            "숫자를 보니 병목은 로그인 벽이 아니라 유입과 첫 행동이었습니다. 연장 기간에는 카드 만들기 화면에 들어온 사람도 0명이었습니다.",
          ],
        },
        {
          heading: "출시 전 검증",
          points: [
            "출시 전 코드 리뷰를 정확성·복잡도·스펙 준수 세 축으로 나눠 따로 돌렸습니다. 정확성 축은 치명 결함 0건이었지만 스펙 준수 축에서 치명 3건이 나와, 축을 합쳤다면 놓쳤을 결함을 런칭 전에 고쳤습니다.",
            "권한 경계는 새 GitHub 계정으로 직접 검증했습니다. 남의 비공개 카드 404, 남의 카드 수정·삭제 차단, 관리자 아닌 계정의 /admin 404를 확인했고, 로그인이 필요 없는 경우는 curl 상태 코드로 먼저 확인해 사람의 시간은 세션이 필요한 검증에만 썼습니다.",
            "런칭 직후 보안 점검 7종(시크릿 노출, 의존성 취약점, 정적 분석, IDOR 등)과 모의 침투를 진행해 보안 헤더 누락을 찾아 고쳤습니다. CSP는 GSAP·GA4·Supabase가 깨질 위험이 있어 의도적으로 넣지 않았습니다.",
          ],
        },
      ],
      learnings: [
        {
          heading: "회고와 향후 방향",
          points: [
            "만드는 데 3주를 썼지만 첫 사용자를 만날 경로는 거의 설계하지 않았습니다. 다음에는 유입 경로를 기능보다 먼저 정하겠습니다.",
            "규칙 결과는 중단이었지만 한 번 더 지켜보기로 했고, 이 결정을 '지속 통과'로 적지 않고 규칙 결과와 따로 기록했습니다. 2차 기준(모르는 외부 작성자 3명 이상)도 결과를 보기 전에 정해 두었습니다.",
            // 출처: stackd 레포 docs/kill-criteria-verdict.md:87-95, docs/evidence/2026-11-23_verdict-2_after
            "11월 23일 2차 판정에서 외부 작성자는 0명이었고, 사이트는 켜 둔 채 신규 개발을 멈췄습니다. 발견·저장·복제 중심의 2.0은 1.0의 연장이 아닌 별도 가설로 보고, 판정 지표와 기준을 먼저 정한 뒤에 시작하기로 했습니다.",
          ],
        },
        {
          heading: "작업 방식",
          points: [
            // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
            "도구 출력은 headroom 프록시로 압축해, 모델에 보내기 전 입력 토큰을 약 1,190만 개(0.8%) 줄였습니다(8/26~11/19 누적).",
            "기획서 → PRD → 구현 순서로 진행했습니다. PRD에서 화면·규칙·분석 이벤트마다 ID(SCR-·BR-·EVT-)를 붙여, 구현과 리뷰가 같은 기준을 가리키게 했습니다.",
            "Claude Code로 개발하면서 리뷰와 점검은 축별 서브에이전트로 나눠 병렬로 돌렸습니다.",
            "매일 무엇을·어떻게·왜·결과를 기록했습니다. 일정이나 계획이 바뀌어도 원안을 지우지 않고 취소선과 바꾼 이유를 함께 남겼습니다.",
            "출시 전에 그만둘 기준(생성 전환율, 최소 표본)을 숫자로 정했고, 표본이 모자라 판정을 미룰 때도 연장 규칙을 결과를 보기 전에 정했습니다.",
            // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
            "세션 사이의 맥락은 claude-mem이 자동으로 관찰·기록하게 해(개발 기간 3,243건), 새 세션마다 이전 결정과 진행 상황을 다시 설명하지 않았습니다. 매일 작업을 마치면 이 기록에서 트러블슈팅·TIL 후보를 뽑아 Notion·Obsidian에 정리했습니다.",
          ],
        },
      ],
    },
    features: [
      { image: stackdWorkflowCard, alt: "워크플로우 카드" },
      { image: stackdGallery, alt: "갤러리" },
    ],
    links: [
      { label: "Live", href: "https://stackd.kr" },
      { label: "Repository", href: "https://github.com/jongyeon01/stackd" },
    ],
  },
  {
    slug: "scored",
    title: "scored",
    period: { start: "2026.08.11", end: "2026.09.10" },
    role: "SOLO",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "Node.js", "npm"],
    techStack: [
      {
        category: "Frontend",
        items: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
      },
      { category: "CLI", items: ["Node.js", "npm"] },
      { category: "Infra", items: ["Vercel"] },
      { category: "Monitoring", items: ["Sentry", "GA4", "Microsoft Clarity"] },
      { category: "Test", items: ["node:test", "Playwright"] },
    ],
    thumbnail: "/thumbnail-scored.png",
    overview: "터미널에서 명령어 한 줄로 그날의 Claude Code 사용 기록을 한눈에 확인하는 서비스",
    // 초안 — body에서 뽑은 문장. 사용자가 교체 예정
    summary: {
      problem:
        "코딩 에이전트를 활용해 개발하는 시간이 늘어나고 있지만, 정작 개발자는 자신이 AI와 어떻게 작업했는지 돌아보기 어렵다.",
      solution:
        "터미널 명령 한줄로 흩어진 세션 기록을 자동으로 수집·분석하고, 작업량과 활용 패턴을 HTML로 시각화하며 대화 기록을 다시 열람할 수 있도록 했다.",
      result:
        "개발자가 자신의 코딩 에이전트 사용량, 작업 패턴, 프롬프트 작성 습관을 파악하고 이전 작업을 참고하며 개발 과정을 회고할 수 있다.",
    },
    body: {
      // 기능 출처: scored 레포 cli/README.md(5-9 실행, 13-16 집계·리포트, 20 네트워크 0).
      // target은 아래 Problem의 근거(docs/grill-log.md:110), value는 사용자 문구(2026-11-23)
      overview: {
        product:
          "터미널에서 명령어 한 줄을 실행하면 그날의 Claude Code 사용 기록을 스탯 카드와 등급으로 정리해 주는 서비스입니다.",
        target: "저처럼 Claude Code를 매일 쓰는 개발자입니다.",
        value: "흩어진 AI 코딩 기록을 하루 단위로 모아, 내가 AI와 어떻게 작업했는지 한눈에 돌아볼 수 있게 합니다.",
        features: [
          { icon: "terminal", title: "명령어 한 줄 실행", description: "설치·로그인 없이 npx 한 줄로 시작" },
          { icon: "chart", title: "오늘의 스탯 카드", description: "프롬프트·세션·토큰·활동 시간·많이 쓴 도구 집계" },
          { icon: "messages", title: "대화 리포트", description: "오늘 나눈 대화 전체를 다시 열람" },
          { icon: "shield", title: "내 컴퓨터에서만 분석", description: "대화 원문은 어디에도 올라가지 않음" },
        ],
      },
      // 문제의식은 사용자 제공 문구(2026-11-23). 대화 리포트 근거: scored cli/README.md
      problem: [
        {
          points: [
            "AI와 나눈 대화는 프로젝트마다 다른 로그 파일로 흩어져 쌓입니다. 어제 무엇을 물었고 어떻게 해결했는지 다시 보려면 파일을 일일이 열어 찾아야 했습니다.",
            // 타깃은 Overview Target으로 옮겼다(2026-11-30). 출처: scored 레포 docs/grill-log.md:110, docs/MVP.md:83-85(킬 크라이테리아)
            "그래서 흩어진 프롬프트와 작업 기록을 하루 단위로 모아, 쉽게 찾아보고 돌아볼 수 있게 만들고 싶었습니다. 목표는 '흩어진 AI 코딩 기록을, 한눈에'였습니다.",
            "출시 전에 판정 기준도 정했습니다. 출시 2주 뒤 데스크톱 방문자 중 결과 페이지 도달률 20%, 도달한 사람 중 공유·저장률 10%에 못 미치면 방향을 바꾸고, 데스크톱 방문이 150명이 안 되면 판정을 보류합니다.",
          ],
        },
      ],
      solution: [
        {
          points: [
            "명령어 한 줄이면 그날의 사용량이 스탯 카드와 대시보드로 정리되고, 대화 전체는 세션별로 묶인 리포트 파일로 함께 열립니다.",
            "재미 요소는 결과 공개 연출 하나로 제한했습니다. '채점 중 → 숫자가 올라감 → 등급이 슬롯처럼 멈춤'으로 이어지는 연출입니다.",
            "처음 보는 사람과 공유 링크로 들어온 사람에게 같은 길이를 보여 주지 않도록 진입 경로에 따라 시간을 다르게 잡았습니다.",
            "모션을 줄이도록 설정한 환경에서는 연출을 띄우지 않고 카드가 바로 나타나게 해서, 연출을 빼도 지표만으로 화면이 완결되게 했습니다.",
          ],
        },
      ],
      engineering: {
        // 출처: scored 레포 docs/MVP.md 데이터 흐름 — CLI가 집계해 URL # 뒤에 싣고 웹이 그 값으로 렌더한다
        architecture: {
          top: { name: "CLI (npx)", role: "내 컴퓨터에서 세션 로그 분석" },
          edge: "URL # 뒤 집계 결과 — 서버로 전송되지 않음",
          core: { name: "Next.js Application", role: "Vercel · 백엔드·DB 없음" },
          children: [
            { name: "Sentry", role: "Monitoring" },
            { name: "GA4 / Clarity", role: "Analytics(결과 페이지 제외)" },
          ],
        },
        decisions: [
          {
            // 출처: scored 레포 docs/MVP.md 데이터 흐름, docs/런칭포스트.md(승인본 '동작 방식')
            heading: "서버 없이 URL # 뒤에 결과를 싣는 구조",
            points: [
              "세션 기록은 개인 작업 내용이라, 업로드도 로그인도 서버도 없이 내 컴퓨터에서만 분석하는 것을 처음부터 전제로 했습니다.",
              "CLI가 내 컴퓨터의 세션 로그를 읽어 통계만 뽑고, 그 결과를 압축해 URL의 # 뒤에 실어 브라우저를 엽니다. # 뒤는 서버로 전송되지 않아 백엔드와 DB 없이 동작하고, 링크를 공유하면 받은 사람의 브라우저가 같은 화면을 그립니다.",
            ],
          },
          {
            // 출처: scored 레포 docs/MVP.md 데이터 흐름 4-1
            heading: "대화 원문은 URL이 아니라 내 컴퓨터의 파일로",
            points: [
              "하루 대화 원문은 URL에 싣기에는 너무 길었고, 브라우저에서 내 컴퓨터의 로컬 서버로 붙는 방식은 Safari에서 막히고 Chrome에서는 권한 팝업이 떴습니다.",
              "그래서 URL에는 집계된 숫자만 싣고, 대화 원문은 내 컴퓨터에 정적 HTML 파일로 만들어 두 번째 탭으로 열기로 했습니다. 원문은 URL과 서버 어디에도 올라가지 않습니다.",
            ],
          },
        ],
        implementation: [
          {
            // 출처: scored 레포 cli/README.md:13-22, cli/src/analyze.ts:32-33·47·55-56
            heading: "의존성 없는 CLI로 숫자만 집계",
            points: [
              "CLI는 Node 내장 모듈만 쓰고(런타임 의존성 0) 네트워크 호출을 하지 않습니다. 내 컴퓨터의 세션 로그(JSONL)를 읽기만 합니다.",
              "시스템 메시지와 서브에이전트 대화는 프롬프트 수에서 빼고, 토큰은 세션이 길수록 커지는 캐시 읽기를 빼고 세어 그날의 실제 작업량에 가깝게 맞췄습니다.",
              "자주 쓴 문장·단어를 뽑을 때 sk-·ghp_·AKIA·Bearer 같은 자격증명 패턴이 든 문장은 결과에서 제외했습니다.",
            ],
          },
          {
            // 출처: scored 레포 cli/README.md:16·26
            heading: "내 컴퓨터에만 남는 대화 리포트",
            points: [
              "그날 대화 전체를 세션별로 묶은 ~/.scored/{날짜}.html 파일을 만들어 두 번째 탭으로 엽니다.",
              "파일 권한은 본인만 읽을 수 있는 0600으로 두고, 최근 7일치만 남기고 오래된 파일은 자동으로 지웁니다.",
            ],
          },
          {
            heading: "숫자가 틀리면 안 되는 로직은 테스트 먼저",
            points: [
              "분석기와 등급 판정처럼 숫자가 틀리면 안 되는 로직은 PRD의 테스트 케이스 번호를 그대로 단위 테스트로 옮겨 먼저 작성했습니다.",
            ],
          },
        ],
        challenges: [
          {
            heading: "로그 파일 복제로 부풀던 사용량",
            points: [
              "가장 오래 붙잡은 건 '세션 하나 = 로그 파일 하나'라는 가정이 틀렸다는 점입니다.",
              "대화를 이어서 하면 기존 기록이 새 파일로 통째 복제되기 때문에, 파일 수를 그대로 세면 프롬프트와 세션이 부풀었습니다.",
              "프롬프트 고유 ID로 중복을 걸러내고, 다른 파일에 완전히 포함되는 파일은 세션 수에서 빼서 숫자를 실제 사용량에 맞췄습니다.",
            ],
          },
          {
            heading: "결과가 새는 경로 막기",
            points: [
              "'업로드하지 않는다'는 약속을 설계가 아니라 실제로 나가는 데이터로 확인했습니다.",
              "집계 결과는 서버로 전송되지 않는 URL의 # 뒤에 실었지만, 주소창 복사·오류 수집·행동 분석 도구로 새는 경로가 남아 있었습니다.",
              "그래서 페이지에 들어오는 즉시 주소에서 데이터를 지우고, 오류 리포트에서는 # 뒤를 잘라내고, 분석 도구는 결과 페이지에서 아예 불러오지 않게 막았습니다.",
            ],
          },
        ],
      },
      result: [
        {
          heading: "런칭 후 지표",
          points: [
            "런칭 후 2주(9/10~9/24) 동안 활성 사용자는 21명(데스크톱 13·모바일 7·태블릿 1)이었습니다. CLI가 데스크톱 전용이라 판정 표본은 데스크톱 13명이고, 미리 정한 최소 표본 150명에 못 미쳐 결과는 '판정 보류'입니다.",
            "표본이 모자란 상태에서 기준을 낮춰 도달률·공유율을 억지로 읽지 않았습니다. 13명에는 제 방문도 섞여 있어 실제 외부 표본은 그보다 적습니다.",
          ],
        },
        {
          heading: "출시 전 검증",
          points: [
            "출시 전 코드 리뷰를 정확성·복잡도·스펙 준수 세 축으로 나눠 병렬로 돌렸습니다. 스펙 준수 축에서 '아래 주소를 복사하라'고 안내하면서 정작 주소를 보여 주지 않던 복사 실패 화면을 찾아 고쳤고, 복잡도 축의 지적으로 쓰지 않는 컴포넌트 변형과 CSS 변수 36줄을 지웠습니다.",
            "출시 기준 체크리스트 15항은 항목마다 '무엇을 보면 통과인지'를 먼저 정하고 실제로 확인했습니다. 에러 화면은 프로덕션에서 일부러 예외를 일으켜, 오류가 난 경로에서도 주소의 # 뒤 데이터가 지워지는지 봤습니다. 결과는 11/15 완료, 코드 결함 0건이었습니다.",
            "오류 수집(Sentry)을 붙일 때는 크래시가 주소 정리보다 먼저 나는 최악의 경우를 재현해, 실제로 전송되는 데이터를 검사했습니다. # 뒤 데이터는 한 글자도 나가지 않았고, 이 과정에서 화면 렌더링 오류가 아예 수집되지 않던 구멍도 찾아 막았습니다.",
          ],
        },
      ],
      learnings: [
        {
          heading: "회고와 향후 방향",
          points: [
            "가장 아쉬운 점은 외부 검증이 0으로 끝난 것입니다. 일정을 줄이면서 런칭 전 사용자 테스트와 런칭 직후 인터뷰를 차례로 접었고, 처음 보는 사람이 어디서 막히는지 한 번도 관찰하지 못했습니다. 제가 직접 전 과정을 완주한 것은 재확인이지 검증이 아니었습니다.",
            "다음에는 일정을 줄일 때 외부 사용자 관찰을 가장 마지막까지 지키는 항목으로 두겠습니다.",
          ],
        },
        {
          heading: "작업 방식",
          points: [
            // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
            "도구 출력은 headroom 프록시로 압축해, 모델에 보내기 전 입력 토큰을 약 650만 개(1.0%) 줄였습니다(8/26~11/15 누적).",
            "MVP 기획서를 쓴 뒤 스트레스 테스트로 범위를 방어하고, PRD로 넘어갔습니다. PRD에서 화면(SCR-)·규칙(BR-)·오류(ERR-)·분석 이벤트(EVT-)마다 ID를 붙여 테스트와 리뷰가 같은 기준을 가리키게 했습니다.",
            "판단을 뒤집은 기록도 지우지 않았습니다. '등급 기준이 틀어졌다'는 첫 측정이 날짜를 자르는 방식의 오류였다는 것을 같은 날 재측정으로 밝혔고, 근거가 없어진 기준 조정은 하지 않은 채 그 과정을 그대로 남겼습니다.",
            // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
            "세션 사이의 맥락은 claude-mem이 자동으로 관찰·기록하게 해(개발 기간 2,045건), 새 세션에서 이전 대화를 다시 입력하지 않았습니다.",
          ],
        },
      ],
    },
    features: [{ alt: "스탯 카드와 대시보드" }, { alt: "세션별 대화 리포트" }],
    links: [
      { label: "Live", href: "https://scored.kr" },
      { label: "Repository", href: "https://github.com/jongyeon01/scored" },
    ],
  },
];
