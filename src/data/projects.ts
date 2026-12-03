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
      "코딩 에이전트로 일하는 방식(상황, 단계, 도구)을 카드 한 장과 상세 페이지로 만들어 공유하고, 탐색에서 다른 개발자의 예시를 보는 서비스",
    // 초안 — body에서 뽑은 문장. 사용자가 교체 예정
    summary: {
      problem: "도구는 이름은 SNS에서 자주 소개되어 알지만, 실제로 어떻게 조합해서 쓰는지는 잘 소개되지 않는 문제.",
      solution: "상황 + 순서 있는 워크플로우 카드로 설계하고, 예시가 모이는 탐색을 서비스의 핵심으로 두는 해결책",
      result:
        "개발자가 자기 워크플로우를 카드 한 장으로 만들어 링크로 공유하고, 탐색에서 다른 개발자의 조합을 찾아볼 수 있게 된 결과",
    },
    body: {
      // Core Features 문구는 사용자 시안(2026-11-30)
      overview: {
        product:
          "코딩 에이전트로 일하는 방식(상황, 단계, 도구)을 카드 한 장과 상세 페이지로 만들어 공유하고, 탐색에서 다른 개발자의 예시를 보는 서비스",
        target:
          "코딩 에이전트를 활용해 개발하며, 다른 개발자의 코딩 에이전트 활용 방식과 도구 조합을 참고하고 싶은 개발자",
        value: "개발자 개인의 코딩 에이전트 활용 경험을 다른 개발자도 참고하고 활용할 수 있는 지식으로 전환",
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
            "Skills, Plugins, MCP 같은 도구는 이름은 다들 알지만, 실제로 어떻게 조합해서 쓰는지는 잘 소개되지 않는 문제",
            "기존 콘텐츠는 개별 도구의 기능과 사용법에 집중되어 있어, 어떤 상황에서 어떤 도구를 선택하고 어떤 순서로 활용해야 하는지 파악하기 어려운 문제",
            "결국 개발자는 자신에게 맞는 작업 방식을 찾기 위해 여러 정보를 탐색하고 직접 시행착오를 겪어야 하는 문제",
          ],
        },
      ],
      solution: [
        {
          points: [
            "그래서 카드 모델을 상황 + 순서 있는 워크플로우 단계로 바꾸고, 예시가 모이는 탐색을 서비스의 핵심으로 다시 정의한 해결책",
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
            points: ["탐색에 다른 사람의 카드가 쌓여야 하는 문제로, Supabase를 도입한 결정"],
          },
          {
            // 출처: stackd 레포 docs/day3-mvp-spec.md 제품 한 줄·'Day 1 대비 변경' 표·핵심 플로우(초안 보존)·F-001(GitHub 핸들 자동)
            heading: "만들기·보기는 로그인 없이, 저장할 때만 GitHub 로그인",
            points: [
              "카드 만들기와 보기는 로그인 없이 열어 두고, 카드를 저장할 때만 GitHub 로그인을 요구했고, 로그인하는 동안 작성 중인 초안은 보존되도록 결정한 결정",
              "작성자 이름은 따로 입력받지 않고 GitHub username을 그대로 쓰도록 결정",
            ],
          },
        ],
        implementation: [
          {
            heading: "신고·문의를 처리하는 관리자 화면(/admin)",
            points: [
              "누구나 카드를 공개할 수 있는 갤러리라서 부적절한 카드를 내릴 수단이 필요했고, 그래서 신고·문의·피드백을 한 화면에서 보고, 처리 완료와 카드 숨김까지 할 수 있는 관리자 화면 구현",
              "관리자 판별은 환경 변수의 허용 목록으로 하고, 값이 비어 있으면 아무도 통과하지 못하게(fail-closed) 했고, 페이지뿐 아니라 서버 액션에서도 매번 다시 확인하고, 관리자가 아니면 로그인 유도 없이 404를 돌려 화면이 있다는 사실 자체를 숨기도록 구현",
              "비공개·숨김 카드도 보고 판단해야 하는 문제로, 이 화면에서만 RLS를 우회하는 service role로 조회하고, 카드를 숨길 때는 1~200자 사유를 필수로 받아 기록을 남기도록 구현",
            ],
          },
        ],
        challenges: [
          {
            heading: "카드 클릭 후 1초 동안 반응이 없던 문제: 원인은 코드가 아니라 리전",
            points: [
              "카드 클릭부터 화면 전환까지 871~1,371ms가 소요되며 사용자에게 반응이 없는 것처럼 느껴지는 문제",
              "Long Task 측정 및 응답 헤더 분석을 통해 서버 함수가 미국 버지니아(iad1)에서 실행되고 있음을 확인",
              "국내 사용자와 서버 간 물리적 거리를 줄이기 위해 Vercel 함수 리전을 서울(icn1)로 변경",
              "추가 비용 없이 TTFB 574~1,402ms → 133~138ms로 단축",
            ],
          },
          {
            heading: "네트워크 연결 실패로 페이지 전체가 깨지는 문제",
            points: [
              "오프라인 상태에서 카드 공개 여부를 변경하면 페이지 전체가 오류 화면으로 전환되는 문제",
              "네트워크 연결 실패 시 서버 액션이 반환값 대신 예외를 던지고, 해당 예외가 Error Boundary까지 전파되는 것을 확인",
              "네트워크 예외를 기존 실패 응답과 동일한 형태로 처리해 기존 롤백 및 토스트 로직을 재사용",
              "카드 상세와 마이페이지 모두 기존 화면 및 공개 상태를 유지하도록 개선했으며, 오프라인 환경에서 콘솔 오류 0건 및 정상 토글 동작 확인",
            ],
          },
          {
            heading: "사용자 행동 분석 도구가 데이터를 수집하지 못하는 문제",
            points: [
              "Clarity 스크립트가 로드되었음에도 실행 오류로 인해 사용자 행동 데이터가 0건 수집되는 문제",
              "브라우저 콘솔을 분석해 공식 스니펫을 변경하는 과정에서 큐 초기화 로직이 누락된 것을 확인",
              "공식 스니펫 전체를 하나의 인라인 Script로 구성해 큐 초기화와 태그 삽입 순서를 보장",
              "Clarity 초기화 오류의 원인을 제거하고, 이후 검증에서 콘솔 오류 0건 확인",
            ],
          },
        ],
      },
      result: [
        {
          heading: "런칭 후 지표",
          points: [
            "출시 후 약 한 달간 방문자 59명, 외부 사용자 카드 생성 0건 확인",
            "측정 방식을 GA4에서 DB 기반으로 변경하여 본인 및 봇의 활동 제외",
            "사용자 행동 데이터 분석을 통해 로그인보다 유입과 초기 행동 단계에 병목이 있다고 판단",
            "외부 작성자 3명 미만이라는 사전 정의된 기준에 따라 기존 생성·공유 가설 종료",
            "직접 생성하는 부담을 줄이기 위해 워크플로우 저장·복제를 새로운 가설로 설정하고 검증 기준 사전 정의",
          ],
        },
        {
          heading: "출시 전 검증",
          points: [
            "코드 리뷰를 정확성·복잡도·스펙 준수 3가지 영역으로 분리하여 독립적으로 검증",
            "정확성 검토에서 발견되지 않은 치명적 결함 3건을 스펙 준수 검토에서 발견하여 출시 전 수정",
            "신규 GitHub 계정과 curl을 활용해 비공개 카드 접근, 타인 카드 수정·삭제, 관리자 페이지 접근 차단 검증",
            "출시 직후 시크릿 노출, 의존성 취약점, IDOR 등 7종의 보안 점검 및 모의 침투 테스트를 진행하여 보안 헤더 누락 문제 수정",
            "GSAP·GA4·Supabase의 동작에 미칠 영향과 서비스 안정성을 고려하여 CSP 적용 보류",
          ],
        },
      ],
      learnings: [
        {
          heading: "회고와 향후 방향",
          points: [
            "3주간 제품 개발에 집중했으나 초기 사용자 유입 경로 설계가 부족했음을 확인",
            "가설 검증 결과와 지속 여부에 대한 의사결정을 분리하여 기록하고, 2차 검증 기준 사전 정의",
            "2차 검증 결과 외부 작성자 0명으로 기존 서비스는 유지하되 신규 개발 중단",
            "기존 가설의 연장이 아닌 발견·저장·복제 중심의 새로운 가설을 수립하고, 개발 착수 전 검증 지표 및 성공 기준 정의",
          ],
        },
        {
          heading: "작업 방식",
          points: [
            "Headroom 프록시를 활용한 도구 출력 압축으로 모델 입력 토큰 약 1,190만 개(0.8%) 절감",
            "기획서 → PRD → 구현 순서로 개발하고, 요구사항별 고유 ID를 부여하여 구현 및 리뷰 기준 일원화",
            "Claude Code 기반 개발과 영역별 서브에이전트 병렬 실행을 통한 코드 리뷰 및 품질 검증",
            "일별 작업 내용, 기술적 의사결정 근거 및 계획 변경 이력 기록",
            "출시 전 가설 검증 지표와 중단 기준을 정량적으로 정의",
            "claude-mem을 활용해 개발 맥락 3,243건을 자동 기록하고, 세션 간 반복적인 맥락 설명 최소화",
            "작업 기록을 기반으로 트러블슈팅 및 TIL을 추출하여 Notion·Obsidian에 정리",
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
        "코딩 에이전트를 활용해 개발하는 시간이 늘어나고 있지만, 정작 개발자는 자신이 코딩 에이전트와 어떻게 작업했는지 돌아보기 어려운 문제",
      solution:
        "터미널 명령 한줄로 흩어진 세션 기록을 자동으로 수집·분석하고, 작업량과 활용 패턴을 HTML로 시각화하며 대화 기록을 다시 열람할 수 있도록 해결",
      result:
        "개발자가 자신의 코딩 에이전트 사용량, 작업 패턴, 프롬프트 작성 습관을 파악하고 이전 작업을 참고하며 개발 과정을 회고할 수 있는 결과",
    },
    body: {
      // 기능 출처: scored 레포 cli/README.md(5-9 실행, 13-16 집계·리포트, 20 네트워크 0).
      // target은 아래 Problem의 근거(docs/grill-log.md:110), value는 사용자 문구(2026-11-23)
      overview: {
        product:
          "터미널에서 명령어 한 줄을 실행하면 그날의 Claude Code 사용 기록을 스탯 카드와 등급으로 정리해 주는 서비스",
        target: "저처럼 코딩 에이전트(Claude Code)를 매일 쓰는 개발자",
        value:
          "흩어진 바이브 코딩 기록을 하루 단위로 모아, 내가 코딩 에이전트와 어떻게 작업했는지 한눈에 돌아볼 수 있는 환경 제공",
        features: [
          { icon: "terminal", title: "명령어 한 줄 실행", description: "설치·로그인 없이 npx 한 줄로 시작" },
          { icon: "chart", title: "오늘의 스탯 카드", description: "프롬프트·세션·토큰·활동 시간·많이 쓴 도구 집계" },
          { icon: "messages", title: "대화 리포트", description: "오늘 나눈 대화 전체를 다시 열람" },
          { icon: "shield", title: "내 컴퓨터에서만 분석", description: "대화 원문은 어디에도 올라가지 않음" },
        ],
      },
      problem: [
        {
          points: [
            "코딩 에이전트와의 대화 기록이 프로젝트별 로그 파일에 분산되어 이전 프롬프트와 작업 내용을 확인하기 어려운 문제",
            "하루 동안 코딩 에이전트와 진행한 작업 과정 및 활용 패턴을 한눈에 파악하기 어려운 문제",
            "시간대별 코딩 에이전트 사용량과 개발 활동 패턴을 확인하기 어려운 문제",
          ],
        },
      ],
      solution: [
        {
          points: [
            "분산된 대화 기록의 세션 단위 구조화 및 프롬프트·작업 내용 리포트 제공",
            "터미널 명령어 한 줄을 통한 사용 기록 수집 및 스탯 카드·대시보드 시각화",
            "시간대별 사용량 시각화를 통한 코딩 에이전트 활용 시간대 및 개발 활동 패턴 분석",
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
              "세션 기록의 개인정보 보호를 위한 로그인 및 데이터 업로드 없는 로컬 분석 구조 설계",
              "CLI를 통한 세션 로그 분석 및 통계 데이터 추출·압축",
              "URL Fragment(#)의 특성을 활용한 백엔드·데이터베이스 없는 결과 시각화 및 링크 공유 구현",
            ],
          },
          {
            // 출처: scored 레포 docs/MVP.md 데이터 흐름 4-1
            heading: "대화 원문은 URL이 아니라 내 컴퓨터의 파일로",
            points: [
              "URL 길이 제한과 Safari·Chrome의 로컬 서버 접근 제약을 고려한 데이터 전달 방식 재설계",
              "집계 데이터는 URL Fragment(#)로 전달하고, 대화 원문은 로컬 정적 HTML 파일로 분리하여 제공",
              "대화 원문의 URL 포함 및 서버 전송을 배제한 개인정보 보호 구조 구현",
            ],
          },
        ],
        implementation: [
          {
            // 출처: scored 레포 cli/README.md:13-22, cli/src/analyze.ts:32-33·47·55-56
            heading: "의존성 없는 CLI로 숫자만 집계",
            points: [
              "Node.js 내장 모듈만 사용하여 런타임 의존성 0개 및 네트워크 호출 없는 로컬 세션 로그(JSONL) 분석 구현",
              "프롬프트 집계에서 시스템 메시지와 서브에이전트 대화를 제외하고, 토큰 집계에서 캐시 읽기를 제외하여 실제 작업량에 가까운 집계 기준 수립",
              "자주 사용한 문장·단어 추출 과정에서 sk-·ghp_·AKIA·Bearer 등 자격증명 패턴이 포함된 문장을 제외하여 민감 정보 노출 방지",
            ],
          },
          {
            heading: "로컬 기반 대화 리포트 생성",
            points: [
              "하루 동안의 대화 원문을 세션별로 구조화하고, ~/.scored/{날짜}.html 파일로 생성하여 별도 브라우저 탭에서 제공",
              "파일 권한을 0600으로 설정하여 소유자만 읽기·쓰기 가능하도록 제한하고, 최근 7일치 리포트만 유지하도록 자동 삭제 구현",
            ],
          },
          {
            heading: "핵심 로직의 테스트 우선 개발",
            points: [
              "분석 및 등급 판정 로직의 정확성을 확보하기 위해 PRD의 테스트 케이스 ID를 기반으로 단위 테스트를 먼저 작성",
            ],
          },
        ],
        challenges: [
          {
            heading: "로그 파일 중복으로 인한 사용량 집계 오류",
            points: [
              "세션 하나가 로그 파일 하나에 대응한다는 초기 가정의 오류 발견",
              "대화 재개 시 기존 기록이 새로운 로그 파일로 복제되어 프롬프트와 세션 수가 중복 집계되는 문제 확인",
              "프롬프트 고유 ID를 기준으로 중복을 제거하고, 다른 로그 파일에 완전히 포함되는 파일을 세션 집계에서 제외하여 집계 정확도 개선",
            ],
          },
          {
            heading: "분석 결과의 외부 유출 방지",
            points: [
              "데이터를 업로드하지 않는다는 설계 원칙을 실제 외부 전송 데이터 검사를 통해 검증",
              "URL Fragment(#) 기반 데이터 전달 과정에서 주소창 복사·오류 수집·행동 분석 도구를 통한 데이터 노출 가능성 확인",
              "페이지 진입 직후 URL Fragment를 제거하고, 오류 리포트에서 Fragment를 제외하도록 처리",
              "결과 페이지에서 행동 분석 도구의 로딩을 차단하여 분석 결과의 외부 전송 방지",
            ],
          },
        ],
      },
      result: [
        {
          heading: "출시 후 사용자 지표",
          points: [
            "출시 후 2주간(9/10~9/24) 활성 사용자 21명 기록(데스크톱 13명·모바일 7명·태블릿 1명)",
            "CLI가 데스크톱 전용이라는 점을 고려하여 데스크톱 사용자 13명을 판정 표본으로 분류",
            "사전에 정의한 최소 표본 150명 미충족으로 가설 판정 보류",
            "개발자 본인의 방문이 포함된 표본의 한계를 고려하여 성공 기준 하향 조정 및 도달률·공유율 해석 보류",
          ],
        },
        {
          heading: "출시 전 품질 및 보안 검증",
          points: [
            "정확성·복잡도·스펙 준수 세 가지 관점으로 코드 리뷰를 분리하여 병렬 수행",
            "복사 실패 화면에서 대체 URL이 표시되지 않는 문제를 발견하여 수정하고, 미사용 컴포넌트 변형 및 CSS 변수 36줄 제거",
            "출시 기준 체크리스트 15개 항목의 통과 조건을 사전에 정의하고 검증 수행(11개 항목 완료, 코드 결함 0건)",
            "프로덕션 환경에서 의도적으로 예외를 발생시켜 오류 상황에서도 URL Fragment가 제거되는지 검증",
            "URL Fragment 제거 이전에 크래시가 발생하는 상황을 재현하고, Sentry로 전송되는 데이터에 Fragment가 포함되지 않는 것을 확인",
            "검증 과정에서 발견한 화면 렌더링 오류의 수집 누락 문제 해결",
          ],
        },
      ],
      learnings: [
        {
          heading: "회고 및 향후 개선 방향",
          points: [
            "일정 단축 과정에서 출시 전 사용자 테스트와 출시 직후 인터뷰를 제외하여 외부 사용자 검증 기회 상실",
            "개발자의 직접적인 서비스 이용 및 기능 확인만으로는 실제 사용자의 불편함과 문제 해결 효과를 검증하기 어렵다는 한계 인식",
            "향후 프로젝트의 일정 조정 과정에서 외부 사용자 테스트 및 관찰을 우선적으로 유지할 필요성 확인",
          ],
        },
        {
          heading: "AI 에이전트 기반 개발 방식",
          points: [
            "Headroom 프록시를 활용하여 도구 출력을 압축하고, 모델에 전달되는 입력 토큰 약 650만 개(1.0%) 절감(8/26~11/15 누적)",
            "MVP 기획서 작성 후 스트레스 테스트를 통해 불필요한 기능 확장을 방지하고 PRD로 구체화",
            "PRD의 화면(SCR-)·도메인 규칙(BR-)·오류(ERR-)·분석 이벤트(EVT-)에 고유 ID를 부여하여 요구사항·테스트·코드 리뷰 간 추적성 확보",
            "등급 판정 기준의 이상을 발견한 후 재측정을 통해 날짜 구분 방식의 오류임을 확인하고, 불필요한 기준 변경 방지",
            "초기 측정 결과부터 재측정 및 의사결정 변경까지의 과정을 기록하여 판단 근거 보존",
            "claude-mem을 활용하여 개발 과정의 맥락을 자동으로 관찰·기록하고(개발 기간 2,045건), 세션 전환 시 이전 대화의 반복 입력 최소화",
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
