import type { StaticImageData } from "next/image";
import scoredConversation from "@/assets/projects/scored-conversation.webp";
import scoredDashboard from "@/assets/projects/scored-dashboard.webp";
import scoredReport from "@/assets/projects/scored-report.webp";
import scoredThumbnail from "@/assets/projects/scored.jpg";
import stackdCard from "@/assets/projects/stackd-card.webp";
import stackdGallery from "@/assets/projects/stackd-gallery.webp";
import stackdThumbnail from "@/assets/projects/stackd.jpg";

// 사실과 수치의 원본은 태그 pre-bankan-redesign의 src/data/projects.ts다.
// 판정 기록의 근거는 stackd/docs/kill-criteria-verdict.md와 scored/docs/PLAN.md다.
// 수치를 고칠 때는 원본과 대조한다. 측정 기간과 한계를 수치에서 떼어 내지 않는다

/** 상세 본문의 장. 순서와 제목은 소유자가 정해 브랜드 케이스 스터디 템플릿과 다르다. 모든 프로젝트가 같은 장을 쓴다 */
export const CHAPTERS = [
  { key: "problem", title: "문제" },
  { key: "features", title: "핵심 기능" },
  { key: "decisions", title: "기술적 의사결정" },
  { key: "troubleshooting", title: "트러블슈팅" },
  { key: "quality", title: "품질 검증" },
  { key: "results", title: "출시 결과" },
  { key: "retrospective", title: "회고" },
  { key: "process", title: "작업 방식" },
] as const;

type Block = {
  heading?: string;
  text: string;
  images?: { src: StaticImageData; alt: string; caption?: string }[];
};

export type ArchNode = { name: string; role?: string };

/** 시스템 아키텍처 구성도. edge는 위와 핵심을 잇는 선의 설명이다 */
export type Architecture = {
  top: ArchNode;
  edge?: string;
  core: ArchNode;
  children: ArchNode[];
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  period: string;
  role: string;
  /** 지금의 운영 상태. 바뀌면 함께 고친다 */
  status: string;
  thumbnail: { src: StaticImageData; alt: string };
  /** label은 풀려던 문제, value는 전 → 후 수치 */
  metrics: { label: string; value: string }[];
  /** 수치 아래 한 줄. 해결 방법과 측정 조건 */
  verdict: { result: string; reason: string };
  liveUrl: string;
  repositoryUrl: string;
  stack: { category: string; items: string[] }[];
  architecture: Architecture;
  chapters: Record<(typeof CHAPTERS)[number]["key"], Block[]>;
};

export const projects: Project[] = [
  {
    slug: "stackd",
    title: "Stackd",
    summary:
      "코딩 에이전트로 일하는 방식을 카드 한 장으로 만들어 공유하고, 다른 개발자의 예시를 찾아보는 서비스입니다.",
    // 좁은 칸에서도 " · " 뒤에서만 줄이 바뀌게 한다. – 뒤는 NBSP만으로 막히지 않아 \u2060을 더한다
    period:
      "2026.08\u00A0–\u2060\u00A02026.09\u00A0개발 · 2026.09\u00A0–\u2060\u00A0현재\u00A0운영",
    role: "1인\u00A0프로젝트",
    status: "서비스 운영 중, 2.0 검증 중",
    thumbnail: {
      src: stackdThumbnail,
      alt: "“도구는 아는데, 어떻게 쓰는지는 모른다.” 문구와 Stackd의 워크플로우 카드 탐색 화면",
    },
    metrics: [
      {
        label: "카드를 누르면 1초 안팎 기다리던 문제",
        value: "574~1,402ms → 133~138ms",
      },
    ],
    verdict: {
      result: "미국에서 돌던 서버 함수를 서울로 옮겨 추가 비용 없이 해결",
      // 좁은 칸에서 측정 조건이 나뉘지 않고 통째로 다음 줄로 넘어가게 한다
      reason: "TTFB,\u00A0프리뷰\u00A0측정",
    },
    liveUrl: "https://stackd.kr",
    repositoryUrl: "https://github.com/jongyeon01/stackd",
    stack: [
      {
        category: "Frontend",
        items: [
          "Next.js",
          "TypeScript",
          "Tailwind CSS",
          "shadcn/ui",
          "GSAP",
          "React ViewTransition",
        ],
      },
      {
        category: "Backend & Security",
        items: ["Supabase", "GitHub OAuth", "RLS"],
      },
      { category: "Deployment & Monitoring", items: ["Vercel", "Sentry"] },
      { category: "Analytics", items: ["GA4", "Microsoft Clarity"] },
    ],
    architecture: {
      top: { name: "User / Browser" },
      core: { name: "Next.js Application", role: "Vercel" },
      children: [
        { name: "Supabase", role: "Database / Auth(GitHub OAuth)" },
        { name: "Sentry", role: "Monitoring" },
        { name: "GA4 / Clarity", role: "Analytics" },
      ],
    },
    chapters: {
      problem: [
        {
          text: "Skills, Plugins, MCP 같은 도구는 이름이 널리 알려져 있지만, 실제로 어떻게 조합해서 쓰는지는 잘 소개되지 않았습니다. 기존 콘텐츠는 개별 도구의 기능과 사용법에 집중되어 있어, 어떤 상황에서 어떤 도구를 어떤 순서로 써야 하는지 파악하기 어려웠습니다. 개발자는 자신에게 맞는 작업 방식을 찾으려고 여러 정보를 탐색하고 직접 시행착오를 겪어야 했습니다.",
        },
      ],
      features: [
        {
          heading: "워크플로우 카드",
          text: "작업 상황, 단계, 도구를 정리하면 카드 한 장과 상세 페이지가 만들어지고, 링크로 공유할 수 있습니다.",
          images: [
            {
              src: stackdCard,
              alt: "상황과 단계별 도구를 정리한 Stackd 워크플로우 카드",
            },
          ],
        },
        {
          heading: "탐색",
          text: "다른 개발자가 코딩 에이전트를 어떻게 쓰는지, 어떤 도구를 조합하는지 찾아볼 수 있습니다.",
          images: [
            {
              src: stackdGallery,
              alt: "여러 개발자의 카드가 모인 Stackd 탐색 화면",
            },
          ],
        },
        {
          heading: "신고와 문의를 처리하는 관리자 화면",
          text: "누구나 카드를 공개할 수 있어 부적절한 카드를 내릴 수단이 필요했습니다. 신고·문의·피드백을 한 화면에서 보고 카드를 숨길 수 있게 했습니다. 관리자 허용 목록이 비어 있으면 아무도 통과하지 못하고, 서버 액션에서도 권한을 매번 다시 확인합니다. 관리자가 아니면 404를 돌려 화면의 존재를 숨깁니다. 비공개 카드를 판단해야 하는 이 화면에서만 RLS를 우회하며, 카드를 숨길 때는 사유를 반드시 남깁니다.",
        },
      ],
      decisions: [
        {
          heading: "정적 서비스 대신 Supabase",
          text: "탐색에는 다른 사람의 카드가 쌓여야 합니다. 정적 서비스로는 이를 해결할 수 없어 Supabase를 도입했습니다.",
        },
        {
          heading: "로그인은 저장할 때만",
          text: "카드 만들기와 보기는 로그인 없이 열어 두고, 저장할 때만 GitHub 로그인을 요구했습니다. 로그인하는 동안 작성 중인 초안은 보존됩니다. 작성자 이름은 따로 입력받지 않고 GitHub username을 그대로 씁니다.",
        },
      ],
      troubleshooting: [
        {
          heading: "카드 클릭 후 1초의 지연",
          text: "카드를 누르고 화면이 바뀌기까지 871~1,371ms가 걸렸습니다. Long Task와 응답 헤더를 분석해 서버 함수가 미국 버지니아(iad1)에서 실행되는 것이 원인임을 확인했습니다. 함수 리전을 서울(icn1)로 바꿔 추가 비용 없이 TTFB를 574~1,402ms에서 133~138ms로 줄였습니다.",
        },
        {
          heading: "연결이 끊기면 페이지 전체가 깨지는 문제",
          text: "오프라인에서 카드 공개 여부를 바꾸면 서버 액션의 예외가 Error Boundary까지 전파되어 페이지 전체가 오류 화면으로 바뀌었습니다. 네트워크 예외를 기존 실패 응답과 같은 형태로 처리해 롤백과 토스트 로직을 재사용했습니다. 오프라인 환경에서 화면이 유지되고 콘솔 오류가 0건인 것을 확인했습니다.",
        },
        {
          heading: "수집되지 않던 행동 데이터",
          text: "Clarity 스크립트가 로드되었는데도 데이터가 0건이었습니다. 공식 스니펫을 바꾸는 과정에서 큐 초기화 로직이 빠진 것이 원인이었습니다. 스니펫 전체를 하나의 인라인 스크립트로 구성해 실행 순서를 보장했고, 이후 콘솔 오류 0건을 확인했습니다.",
        },
      ],
      quality: [
        {
          heading: "출시 전 검증",
          text: "코드 리뷰를 정확성, 복잡도, 스펙 준수로 나눠 독립적으로 진행했습니다. 정확성 검토에서 발견되지 않은 치명적 결함 3건을 스펙 준수 검토에서 찾아 출시 전에 고쳤습니다. 신규 계정과 curl로 비공개 카드 접근, 타인 카드 수정·삭제, 관리자 페이지 접근이 차단되는지 확인했습니다.",
        },
        {
          heading: "출시 직후 보안 점검",
          text: "시크릿 노출, 의존성 취약점, IDOR 등 7종의 점검과 모의 침투 테스트를 진행해 누락된 보안 헤더를 수정했습니다. CSP는 GSAP·GA4·Supabase의 동작에 미칠 영향을 고려해 적용을 보류했습니다.",
        },
      ],
      results: [
        {
          heading: "출시 후 지표",
          text: "출시 후 약 한 달간(9/10~10/12) 방문자는 59명이었습니다. GA4 총 사용자 기준이라 본인과 봇이 포함된 값이고, 실제 외부 방문자는 이보다 적습니다. 이 때문에 카드 생성은 GA4 대신 제품 DB에서 본인을 빼고 셌고, 결과는 0건이었습니다. 행동 데이터를 보고 로그인보다 유입과 초기 행동 단계에 병목이 있다고 판단했습니다.",
        },
        {
          heading: "가설 판정",
          text: "출시 2주 뒤에는 최소 표본에 미치지 못해 판정을 보류하고 기간을 한 번 연장했습니다. 이때 결과를 보기 전에 '외부 작성자 3명 미만이면 중단'이라는 기준을 정했습니다. 연장 후에도 0명이었지만 바로 접지 않고 2차 기준과 판정일을 다시 고정했습니다. 11월 23일 2차 판정에서도 0명이어서 생성·공유 가설을 종료했습니다.",
        },
        {
          // 2027-01-04 판정이 나오면 이 항목과 status를 함께 고친다
          heading: "진행 중인 2.0",
          text: "직접 만드는 부담을 줄이도록 다른 개발자의 워크플로우를 저장하고 복제하는 새 가설을 세워 2.0을 배포했습니다. 개발에 앞서 본인을 제외하고 저장하거나 복제한 사람이 3명 이상이면 계속하기로 정했습니다. 12월 28일 집계를 확인한 뒤에는 방문·탐색 수요를 보는 가설로 바꾸고 기준을 다시 정했습니다. 12월 28일부터 1월 3일까지 카드 상세나 탐색 화면을 본 방문자가 10명 이상이면 계속하고, 미만이면 유지 모드로 전환합니다. 판정일은 2027년 1월 4일입니다.",
        },
      ],
      retrospective: [
        {
          heading: "제품보다 부족했던 유입 설계",
          text: "3주간 제품 개발에 집중했지만 초기 사용자가 들어올 경로를 충분히 설계하지 못했습니다.",
        },
      ],
      process: [
        {
          text: "기획서, PRD, 구현 순으로 진행하고 요구사항마다 고유 ID를 붙여 구현과 리뷰의 기준을 하나로 맞췄습니다. Claude Code와 영역별 서브에이전트로 개발과 리뷰를 병행했고, 의사결정 근거와 계획 변경을 날마다 기록했습니다. 개발 맥락 3,243건을 claude-mem으로 자동 기록했고, Headroom 프록시로 모델 입력 토큰 약 1,190만 개(0.8%)를 줄였습니다.",
        },
      ],
    },
  },
  {
    slug: "scored",
    title: "Scored",
    summary:
      "터미널 명령어 한 줄로 그날의 Claude Code 사용 기록을 분석해 스탯 카드와 등급으로 보여주는 서비스입니다.",
    period:
      "2026.08\u00A0–\u2060\u00A02026.09\u00A0개발 · 2026.09\u00A0–\u2060\u00A0현재\u00A0운영",
    role: "1인\u00A0프로젝트",
    status: "서비스 운영 중",
    thumbnail: {
      src: scoredThumbnail,
      alt: "“흩어진 AI 코딩 기록을, 한눈에.” 문구와 Scored의 오늘의 성적표 화면",
    },
    metrics: [
      {
        label: "대화를 재개하면 사용량이 두 번 세어지던 문제",
        value: "28개 → 15개",
      },
    ],
    verdict: {
      result: "복제된 기록을 고유 ID로 찾아 제거",
      reason: "본인 기록 1일 측정",
    },
    liveUrl: "https://scored.kr",
    repositoryUrl: "https://github.com/jongyeon01/scored",
    stack: [
      {
        category: "Frontend",
        items: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui"],
      },
      { category: "CLI", items: ["Node.js", "npm"] },
      { category: "Deployment", items: ["Vercel"] },
      {
        category: "Monitoring & Analytics",
        items: ["Sentry", "GA4", "Microsoft Clarity"],
      },
      { category: "Test", items: ["node:test", "Playwright"] },
    ],
    architecture: {
      top: { name: "CLI (npx)", role: "내 컴퓨터에서 세션 로그 분석" },
      edge: "URL # 뒤 집계 결과 — 서버로 전송되지 않음",
      core: { name: "Next.js Application", role: "Vercel · 백엔드·DB 없음" },
      children: [
        { name: "Sentry", role: "Monitoring" },
        { name: "GA4 / Clarity", role: "Analytics(결과 페이지 제외)" },
      ],
    },
    chapters: {
      problem: [
        {
          text: "코딩 에이전트와 개발하는 시간은 늘었지만, 그 과정을 돌아보기는 어려웠습니다. 대화 기록이 프로젝트별 로그 파일에 흩어져 있어 이전 프롬프트와 작업 내용을 확인하기 어려웠습니다. 하루의 작업 과정과 시간대별 사용 패턴도 한눈에 파악할 수 없었습니다.",
        },
      ],
      features: [
        {
          heading: "명령어 한 줄로 보는 하루",
          text: "설치와 로그인 없이 npx 한 줄로 시작합니다. 프롬프트, 세션, 토큰, 활동 시간, 많이 쓴 도구를 집계해 스탯 카드와 대시보드로 보여주고, 시간대별 사용량으로 개발 활동 패턴을 확인할 수 있습니다.",
          images: [
            {
              src: scoredReport,
              alt: "유형과 B+ 등급, 프롬프트·세션·토큰·활동 시간을 정리한 Scored 성적표",
              caption: "성적표 (샘플 데이터 화면)",
            },
            {
              src: scoredDashboard,
              alt: "24시간 타임라인과 이번 주 추이를 보여주는 Scored 대시보드",
              caption: "대시보드 일부 (샘플 데이터 화면)",
            },
          ],
        },
        {
          heading: "로컬 대화 리포트",
          text: "하루의 대화 원문을 세션별로 정리해 로컬 HTML 파일로 만들고 새 탭에서 엽니다. 파일은 소유자만 읽고 쓸 수 있으며, 최근 7일치만 남기고 자동으로 삭제합니다.",
          images: [
            {
              src: scoredConversation,
              alt: "세션 목록과 검색창, 나와 Claude의 대화를 시간순으로 보여주는 Scored 대화 리포트",
              caption: "대화 리포트 (샘플 데이터 화면)",
            },
          ],
        },
        {
          heading: "출시 후 의견을 반영한 기능",
          text: "Threads에서 받은 의견 2건을 반영해 같은 요구를 다시 설명한 구간을 모아 보여주고, 하루 동안 한 일을 프로젝트별 요약 카드로 정리했습니다. 대화 원문이 외부로 나가지 않도록 AI를 새로 호출하지 않고 세션 기록에 남은 요약을 활용했습니다.",
        },
      ],
      decisions: [
        {
          heading: "서버 없이 결과를 전달하는 구조",
          text: "세션 기록에는 개인정보가 담길 수 있어 로그인과 업로드가 없는 로컬 분석 구조를 택했습니다. CLI가 로그를 분석해 통계를 압축하고, 서버로 전송되지 않는 URL Fragment(#)에 실어 웹에서 보여줍니다. 백엔드와 데이터베이스 없이 시각화와 링크 공유가 가능합니다.",
        },
        {
          heading: "대화 원문은 내 컴퓨터의 파일로",
          text: "URL 길이 제한과 브라우저의 로컬 서버 접근 제약을 고려해 전달 방식을 나눴습니다. 집계 결과만 URL에 싣고, 대화 원문은 로컬 HTML 파일로 제공합니다. 원문은 URL에도 서버에도 올라가지 않습니다.",
        },
        {
          heading: "의존성 없는 CLI",
          text: "Node.js 내장 모듈만 사용해 런타임 의존성 0개, 네트워크 호출 없이 로그를 분석합니다. 시스템 메시지, 서브에이전트 대화, 캐시 읽기를 집계에서 제외해 실제 작업량에 가까운 기준을 세웠습니다. 자격증명 패턴이 포함된 문장은 추출 대상에서 뺐습니다.",
        },
      ],
      troubleshooting: [
        {
          heading: "중복 집계되던 사용량",
          text: "세션 하나가 로그 파일 하나라는 초기 가정이 틀렸습니다. 대화를 재개하면 기존 기록이 새 파일로 복제되어 프롬프트와 세션이 두 번 집계되었습니다. 프롬프트 고유 ID로 중복을 제거하고, 다른 파일에 완전히 포함되는 파일은 세션 집계에서 제외했습니다.",
        },
        {
          heading: "분석 결과의 외부 유출 방지",
          text: "실제 외부 전송 데이터를 검사해, 주소창 복사와 오류 수집·행동 분석 도구를 통해 결과가 노출될 수 있음을 확인했습니다. 페이지에 들어오면 바로 Fragment를 지우고, 오류 리포트에서 제외하며, 결과 페이지에서는 행동 분석 도구를 불러오지 않습니다.",
        },
      ],
      quality: [
        {
          heading: "출시 전 품질 검증",
          text: "분석과 등급 판정 로직은 PRD의 테스트 케이스 ID를 기준으로 단위 테스트를 먼저 작성했습니다. 코드 리뷰는 정확성, 복잡도, 스펙 준수로 나눠 진행했습니다. 출시 기준 15개 항목의 통과 조건을 미리 정했고, 11개 항목을 완료했으며 코드 결함은 0건이었습니다.",
        },
        {
          heading: "오류 상황에서의 개인정보 검증",
          text: "프로덕션에서 일부러 예외를 발생시켜 Sentry로 전송되는 데이터에 Fragment가 포함되지 않는 것을 확인했습니다. 이 과정에서 화면 렌더링 오류가 수집되지 않던 문제도 찾아 해결했습니다.",
        },
      ],
      results: [
        {
          heading: "출시 후 지표",
          text: "출시 후 2주간(9/10~9/24) GA4 활성 사용자는 21명이었습니다(데스크톱 13명, 모바일 7명, 태블릿 1명). CLI는 데스크톱 전용이므로 13명을 판정 표본으로 분류했습니다. 사전에 정한 최소 표본 150명에 미치지 못해 가설 판정을 보류했습니다. 본인의 방문도 섞여 있어 실제 외부 표본은 13명 이하입니다. 기준을 낮춰 억지로 판정하지 않았고, 도달률과 공유율도 해석하지 않았습니다.",
        },
      ],
      retrospective: [
        {
          heading: "사용자 검증은 마지막까지 남겨야 할 일정",
          text: "일정을 줄이면서 출시 전 사용자 테스트와 출시 직후 인터뷰를 제외해 외부 사용자에게 검증받을 기회를 놓쳤습니다. 직접 써 보는 것만으로는 실제 사용자의 불편함과 해결 여부를 확인하기 어렵습니다. 다음 프로젝트에서는 일정을 조정하더라도 외부 사용자 테스트를 우선 유지하려고 합니다.",
        },
        {
          heading: "기준을 바꾸기 전에 다시 측정하기",
          text: "등급 판정 기준에서 이상을 발견했을 때 바로 고치지 않고 다시 측정했습니다. 원인은 기준이 아니라 날짜 구분 방식의 오류였습니다. 초기 측정부터 의사결정이 바뀌기까지의 과정을 기록해 판단 근거를 남겼습니다.",
        },
      ],
      process: [
        {
          text: "MVP 기획서를 스트레스 테스트로 검토해 불필요한 기능 확장을 막고 PRD로 구체화했습니다. 화면, 규칙, 오류, 이벤트에 고유 ID를 붙여 요구사항과 테스트, 코드 리뷰를 연결했습니다. 개발 맥락 2,045건을 claude-mem으로 자동 기록했고, Headroom 프록시로 모델 입력 토큰 약 650만 개(1.0%, 8/26~11/15 누적)를 줄였습니다.",
        },
      ],
    },
  },
];
