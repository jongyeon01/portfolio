import type { StaticImageData } from "next/image";
import stackdAfter from "@/assets/projects/stackd/after.png";
import scoredHeadroom from "@/assets/projects/scored/headroom.png";
import stackdBefore from "@/assets/projects/stackd/before.png";
import stackdHeadroom from "@/assets/projects/stackd/headroom.png";
import stackdRegionAfter from "@/assets/projects/stackd/region-after.png";
import stackdRegionBefore from "@/assets/projects/stackd/region-before.png";

// 값은 전부 실데이터다(링크·썸네일·개요·body).
// 썸네일은 7MB대 원본 JPG다 — unoptimized라 그대로 나가니 webp 최적화가 남았다.
//
// 메인 목록은 period·role·title·thumbnail·overview·summary를 쓴다
// (2026-11-04 Editorial Case Study 전환으로 R8 확대). stack도 목록 전용(앞 4개),
// techStack·body·links는 상세 전용.
//
// 본문 그림(body[].media) — 파일은 src/assets/projects/<slug>/에 두고 import해
// image에 넣는다. 크기는 빌드가 읽고(비율 자유), 해시 URL로 영구 캐시된다.
// public/에 두면 안 된다 — import 사본과 원본이 두 벌 배포된다.
// image를 비워 두면 16:9 프레임에 alt가 대체 텍스트로 뜬다(이미지 준비 전 자리).

/** 그림 한 칸 — image 없으면 alt가 자리 문구, label은 단계 아래 */
export type Shot = { image?: StaticImageData; alt: string; label?: string };

/** 장 그림 배치 — image 전폭 / compare 2열 / steps N열 */
export type Media =
  | { kind: "image"; shot: Shot }
  | { kind: "compare"; before: Shot; after: Shot }
  | { kind: "steps"; shots: Shot[] };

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
  /** 상세 본문 — 섹션 제목(h2) 아래 항목들.
   *  항목 = 소항목 제목(h3, 선택) + 글머리 목록 */
  body: {
    title: string;
    /** 장 머리 아래 그림 — 없으면 글만 */
    media?: Media;
    items: { heading?: string; points: string[] }[];
  }[];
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
      problem: "AI 도구 이름은 다들 알지만, 실제로 어떤 순서로 엮어 쓰는지는 보이지 않습니다.",
      solution:
        "도구 목록 카드를 '상황 + 순서 있는 워크플로우' 카드로 다시 설계하고, 예시가 모이는 갤러리를 서비스의 핵심으로 뒀습니다.",
      result: "함수 리전을 서울로 옮겨 TTFB를 574~1,402ms에서 133~138ms로 줄였습니다.",
    },
    body: [
      {
        title: "왜 만들었나",
        media: {
          kind: "compare",
          before: {
            image: stackdBefore,
            alt: "도구를 나열한 AI 스택 목록 카드",
          },
          after: {
            image: stackdAfter,
            alt: "상황과 순서 있는 워크플로우 단계 카드",
          },
        },
        items: [
          {
            points: [
              "Claude Code, MCP, 에이전트 같은 도구는 이름은 다들 알지만, 실제로 어떤 순서로 엮어 쓰는지는 잘 보이지 않습니다.",
              "처음 기획은 '내 AI 스택 목록 카드'였습니다. 그런데 Day 3에 다시 따져 보니 도구를 나열하는 것만으로는 '어떻게 쓰는지'가 전달되지 않았습니다.",
              "그래서 카드 모델을 상황 + 순서 있는 워크플로우 단계로 바꾸고, 예시가 모이는 갤러리를 서비스의 핵심으로 다시 정의했습니다. 이 결정 때문에 원래 계획이던 '백엔드 없는 정적 서비스'를 접고 Supabase를 도입했습니다.",
            ],
          },
        ],
      },
      {
        title: "기술적 판단과 트러블슈팅",
        media: {
          kind: "compare",
          before: {
            image: stackdRegionBefore,
            alt: "x-vercel-id icn1::iad1 — 함수가 버지니아에서 실행, 서버 응답 대기 501ms",
          },
          after: {
            image: stackdRegionAfter,
            alt: "x-vercel-id icn1::icn1 — 함수가 서울에서 실행, 서버 응답 대기 177ms",
          },
        },
        items: [
          {
            heading: "1. 카드 클릭 후 1초 동안 반응이 없던 문제: 원인은 코드가 아니라 리전",
            points: [
              "클릭부터 화면 전환까지 871~1,371ms가 걸렸지만 longtask는 0건이어서 클라이언트 문제는 아니었습니다. 응답 헤더 x-vercel-id: icn1::iad1을 확인하니, 엣지는 인천인데 서버 함수는 미국 버지니아(Vercel 기본값)에서 돌고 있었습니다.",
              "함수 리전을 서울(icn1)로 지정해 TTFB를 574~1,402ms에서 133~138ms로 줄였습니다. 추가 비용은 없었습니다. 전환 애니메이션은 새 페이지가 도착한 뒤에 시작되는 구조라서, Day 6부터 있던 지연이 애니메이션 때문에 눈에 띄게 된 것이었습니다.",
            ],
          },
          {
            heading: "2. 신고·문의를 처리하는 관리자 화면(/admin) 직접 구현",
            points: [
              "누구나 카드를 공개할 수 있는 갤러리라서 부적절한 카드를 내릴 수단이 필요했습니다. 그래서 신고·문의·피드백을 한 화면에서 보고, 처리 완료와 카드 숨김까지 할 수 있는 관리자 화면을 만들었습니다.",
              "관리자 판별은 환경 변수의 허용 목록으로 하고, 값이 비어 있으면 아무도 통과하지 못하게(fail-closed) 했습니다. 페이지뿐 아니라 서버 액션에서도 매번 다시 확인하고, 관리자가 아니면 로그인 유도 없이 404를 돌려 화면이 있다는 사실 자체를 숨겼습니다.",
              "비공개·숨김 카드도 보고 판단해야 해서 이 화면에서만 RLS를 우회하는 service role로 조회했습니다. 카드를 숨길 때는 1~200자 사유를 필수로 받아 기록을 남겼습니다.",
              "조회가 실패해도 화면에는 '신고 0건'으로 보이던 버그를 리뷰에서 찾았습니다. 에러를 읽지 않으면 장애가 빈 목록으로 위장되기 때문에, 실패는 실패로 표시하도록 고쳤습니다.",
            ],
          },
        ],
      },
      {
        title: "품질 관리",
        items: [
          {
            points: [
              "출시 전 코드 리뷰를 정확성·복잡도·스펙 준수 세 축으로 나눠 따로 돌렸습니다. 정확성 축은 치명 결함 0건이었지만 스펙 준수 축에서 치명 3건이 나와, 축을 합쳤다면 놓쳤을 결함을 런칭 전에 고쳤습니다.",
              "권한 경계는 새 GitHub 계정으로 직접 검증했습니다. 남의 비공개 카드 404, 남의 카드 수정·삭제 차단, 관리자 아닌 계정의 /admin 404를 확인했고, 로그인이 필요 없는 경우는 curl 상태 코드로 먼저 확인해 사람의 시간은 세션이 필요한 검증에만 썼습니다.",
              "런칭 직후 보안 점검 7종(시크릿 노출, 의존성 취약점, 정적 분석, IDOR 등)과 모의 침투를 진행해 보안 헤더 누락을 찾아 고쳤습니다. CSP는 GSAP·GA4·Supabase가 깨질 위험이 있어 의도적으로 넣지 않았습니다.",
            ],
          },
        ],
      },
      {
        title: "결과와 회고",
        media: { kind: "image", shot: { alt: "측정 차트 · 검증 결과" } },
        items: [
          {
            points: [
              "런칭 후 약 한 달(9/10~10/12) 동안 방문자는 59명, 외부 사용자가 만든 카드는 0장이었습니다. 미리 정한 규칙으로는 '중단'입니다.",
              "숫자를 보니 병목은 로그인 벽이 아니라 유입과 첫 행동이었습니다. 연장 기간에는 카드 만들기 화면에 들어온 사람도 0명이었습니다.",
              "규칙 결과는 중단이었지만 계속하기로 했고, 이 결정을 '지속 통과'로 적지 않고 규칙 결과와 따로 기록했습니다. 2차 기준(모르는 외부 작성자 3명 이상)도 결과를 보기 전에 정해 두었습니다.",
              "만드는 데 3주를 썼지만 첫 사용자를 만날 경로는 거의 설계하지 않았습니다. 다음에는 유입 경로를 기능보다 먼저 정하겠습니다.",
            ],
          },
        ],
      },
      {
        title: "작업 방식",
        // headroom 증빙 자리 — 원본 캡처: docs/evidence/2026-11-19_ai-workflow-tokens_after
        media: {
          kind: "image",
          shot: {
            image: stackdHeadroom,
            alt: "headroom 대시보드 Per-Project Savings의 stackd 행 — 줄인 토큰 11.9M, 절감률 0.8%, 마지막 활동 2026-11-19",
          },
        },
        items: [
          {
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
    overview:
      "터미널에서 명령어 한 줄을 실행하면 그날의 Claude Code 사용 기록을 스탯 카드와 등급으로 정리해 주는 서비스",
    // 초안 — body에서 뽑은 문장. 사용자가 교체 예정
    summary: {
      problem: "대화를 이어 하면 기록이 새 로그 파일로 복제되어, 파일 수를 세면 사용량이 부풀었습니다.",
      solution: "프롬프트 고유 ID로 중복을 거르고, 다른 파일에 포함되는 파일은 세션 수에서 뺐습니다.",
      result: "집계 결과는 서버로 가지 않는 URL # 뒤에 싣고, 주소·오류 리포트·분석 도구로 새는 경로까지 막았습니다.",
    },
    body: [
      {
        title: "왜 만들었나",
        media: {
          kind: "compare",
          before: { alt: "주소·오류 리포트·분석 도구로 결과가 새는 경로" },
          after: { alt: "# 뒤 데이터 즉시 삭제·절단·분석 도구 차단" },
        },
        items: [
          {
            points: [
              "'업로드하지 않는다'는 약속을 설계가 아니라 실제로 나가는 데이터로 확인했습니다.",
              "집계 결과는 서버로 전송되지 않는 URL의 # 뒤에 실었지만, 주소창 복사·오류 수집·행동 분석 도구로 새는 경로가 남아 있었습니다.",
              "그래서 페이지에 들어오는 즉시 주소에서 데이터를 지우고, 오류 리포트에서는 # 뒤를 잘라내고, 분석 도구는 결과 페이지에서 아예 불러오지 않게 막았습니다.",
            ],
          },
        ],
      },
      {
        title: "주요 기능",
        media: {
          kind: "steps",
          shots: [
            { alt: "터미널에서 명령어 실행", label: "실행" },
            { alt: "채점 결과 공개 연출", label: "채점" },
            { alt: "스탯 카드와 등급", label: "결과 카드" },
          ],
        },
        items: [
          {
            points: [
              "가장 오래 붙잡은 건 '세션 하나 = 로그 파일 하나'라는 가정이 틀렸다는 점입니다.",
              "대화를 이어서 하면 기존 기록이 새 파일로 통째 복제되기 때문에, 파일 수를 그대로 세면 프롬프트와 세션이 부풀었습니다.",
              "프롬프트 고유 ID로 중복을 걸러내고, 다른 파일에 완전히 포함되는 파일은 세션 수에서 빼서 숫자를 실제 사용량에 맞췄습니다.",
            ],
          },
        ],
      },
      {
        title: "기술적 판단과 트러블슈팅",
        media: {
          kind: "image",
          shot: { alt: "이어 하기로 복제된 로그 파일과 프롬프트 ID 중복 제거 구조" },
        },
        items: [
          {
            points: [
              "재미 요소는 결과 공개 연출 하나로 제한했습니다. '채점 중 → 숫자가 올라감 → 등급이 슬롯처럼 멈춤'으로 이어지는 연출입니다.",
              "처음 보는 사람과 공유 링크로 들어온 사람에게 같은 길이를 보여 주지 않도록 진입 경로에 따라 시간을 다르게 잡았습니다.",
              "모션을 줄이도록 설정한 환경에서는 연출을 띄우지 않고 카드가 바로 나타나게 해서, 연출을 빼도 지표만으로 화면이 완결되게 했습니다.",
            ],
          },
        ],
      },
      {
        title: "품질 관리",
        items: [
          {
            points: [
              "출시 전 코드 리뷰를 정확성·복잡도·스펙 준수 세 축으로 나눠 병렬로 돌렸습니다. 스펙 준수 축에서 '아래 주소를 복사하라'고 안내하면서 정작 주소를 보여 주지 않던 복사 실패 화면을 찾아 고쳤고, 복잡도 축의 지적으로 쓰지 않는 컴포넌트 변형과 CSS 변수 36줄을 지웠습니다.",
              "출시 기준 체크리스트 15항은 항목마다 '무엇을 보면 통과인지'를 먼저 정하고 실제로 확인했습니다. 에러 화면은 프로덕션에서 일부러 예외를 일으켜, 오류가 난 경로에서도 주소의 # 뒤 데이터가 지워지는지 봤습니다. 결과는 11/15 완료, 코드 결함 0건이었습니다.",
              "오류 수집(Sentry)을 붙일 때는 크래시가 주소 정리보다 먼저 나는 최악의 경우를 재현해, 실제로 전송되는 데이터를 검사했습니다. # 뒤 데이터는 한 글자도 나가지 않았고, 이 과정에서 화면 렌더링 오류가 아예 수집되지 않던 구멍도 찾아 막았습니다.",
            ],
          },
        ],
      },
      {
        title: "결과와 회고",
        media: { kind: "image", shot: { alt: "측정 차트 · 검증 결과" } },
        items: [
          {
            points: [
              "런칭 후 2주(9/10~9/24) 동안 활성 사용자는 21명(데스크톱 13·모바일 7·태블릿 1)이었습니다. CLI가 데스크톱 전용이라 판정 표본은 데스크톱 13명이고, 미리 정한 최소 표본 150명에 못 미쳐 결과는 '판정 보류'입니다.",
              "표본이 모자란 상태에서 기준을 낮춰 도달률·공유율을 억지로 읽지 않았습니다. 13명에는 제 방문도 섞여 있어 실제 외부 표본은 그보다 적습니다.",
              "가장 아쉬운 점은 외부 검증이 0으로 끝난 것입니다. 일정을 줄이면서 런칭 전 사용자 테스트와 런칭 직후 인터뷰를 차례로 접었고, 처음 보는 사람이 어디서 막히는지 한 번도 관찰하지 못했습니다. 제가 직접 전 과정을 완주한 것은 재확인이지 검증이 아니었습니다.",
              "다음에는 일정을 줄일 때 외부 사용자 관찰을 가장 마지막까지 지키는 항목으로 두겠습니다.",
            ],
          },
        ],
      },
      {
        title: "작업 방식",
        // headroom 증빙 자리 — 원본 캡처: docs/evidence/2026-11-19_ai-workflow-tokens_after
        media: {
          kind: "image",
          shot: {
            image: scoredHeadroom,
            alt: "headroom 대시보드 Per-Project Savings의 scored 행 — 줄인 토큰 6.5M, 절감률 1.0%, 마지막 활동 2026-11-15",
          },
        },
        items: [
          {
            points: [
              // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
              "도구 출력은 headroom 프록시로 압축해, 모델에 보내기 전 입력 토큰을 약 650만 개(1.0%) 줄였습니다(8/26~11/15 누적).",
              "MVP 기획서를 쓴 뒤 스트레스 테스트로 범위를 방어하고, PRD로 넘어갔습니다. PRD에서 화면(SCR-)·규칙(BR-)·오류(ERR-)·분석 이벤트(EVT-)마다 ID를 붙여 테스트와 리뷰가 같은 기준을 가리키게 했습니다.",
              "분석기와 등급 판정처럼 숫자가 틀리면 안 되는 로직은 PRD의 테스트 케이스 번호를 그대로 단위 테스트로 옮겨 먼저 작성했습니다.",
              "판단을 뒤집은 기록도 지우지 않았습니다. '등급 기준이 틀어졌다'는 첫 측정이 날짜를 자르는 방식의 오류였다는 것을 같은 날 재측정으로 밝혔고, 근거가 없어진 기준 조정은 하지 않은 채 그 과정을 그대로 남겼습니다.",
              // 수치 출처: docs/evidence/2026-11-19_ai-workflow-tokens_after
              "세션 사이의 맥락은 claude-mem이 자동으로 관찰·기록하게 해(개발 기간 2,045건), 새 세션에서 이전 대화를 다시 입력하지 않았습니다. 이 서비스 아이디어도 claude-mem에 쌓인 제 프롬프트 기록을 들여다보다가 나왔습니다.",
            ],
          },
        ],
      },
    ],
    links: [
      { label: "Live", href: "https://scored.kr" },
      { label: "Repository", href: "https://github.com/jongyeon01/scored" },
    ],
  },
];
