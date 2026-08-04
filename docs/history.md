# 작업 기록

## Phase 0 — 스캐폴딩 (2026-08-04)

### 무엇을
Next.js 16 프로젝트 골격을 만들고, resume 프로젝트의 컬러 토큰을 이식하고, GSAP 플러그인 등록·모션 상수 단일 출처를 세웠다.

### 어떻게
- `create-next-app@16`(메이저 고정) — TypeScript / Tailwind v4 / App Router / `@/*` 별칭. 결과 Next 16.3.0 + React 19.2.8
- `gsap` `@gsap/react` `react-icons` 설치. 애니메이션 라이브러리는 gsap 계열뿐(Lenis·framer-motion 미사용)
- `src/app/globals.css` — resume `globals.css`의 `:root` 토큰 6종과 `@theme inline`을 **복사** 이식. 재타이핑하지 않았다
- `src/app/layout.tsx` — Syne(제목)/Outfit(본문) `next/font/google`, `lang="ko"`, metadata
- `src/lib/gsap.ts` — `"use client"` + 플러그인 9종 등록 + `EASE`/`DUR`/`STAGGER`

### 왜
- **컬러 재타이핑 금지**: 값을 손으로 다시 치면 오타 하나가 최우선 요구사항 R1(resume와 컬러 통일) 위반이 된다
- **`scroll-behavior: smooth` 제외**: ScrollSmoother와 스크롤 주도권이 충돌한다
- **`.section-divider` 제외**: resume의 섹션 행 골격을 포트폴리오는 쓰지 않는다
- **앰비언트 광원을 `#smooth-content::before`로 이동**: `body::before`에 두면 불투명한 본문에 완전히 가려진다(리빌 푸터 구조상 본문 배경이 불투명해야 함)
- **`#preloader` reduced-motion 재선언**: reduced 블록의 `animation-duration: .01ms !important`가 Phase 3의 프리로더 CSS 페일세이프를 즉시 발화시킨다. ID 선택자가 `*`를 이기므로 여기서 막았다
- **ScrollToPlugin 미등록**: 고정 요소 이동은 `ScrollTrigger.maxScroll`로 처리하기로 해서 사용처가 없다
- **모션 상수 단일 출처**: 컴포넌트마다 duration 리터럴이 흩어지면 나중에 전체 템포를 못 바꾼다
- **이미지 `unoptimized` 확정**: 프리로더가 재는 URL과 실제 렌더 URL이 달라지면 "실제 로딩 진행률"이라는 전제가 무너진다

### 작업 결과
- 플러그인 등록 검증 스크립트 통과 (9종 전부)
- `npm run lint` 경고 0
- `npm run build` 성공 — Next.js 16.3.0 (Turbopack), `/` `/_not-found` 정적 프리렌더
- 섹션 컴포넌트·애니메이션·콘텐츠는 만들지 않았다 (Phase 1 이후 범위)

### 겪은 문제
`create-next-app`은 대상 디렉터리에 화이트리스트 밖 파일이 있으면 **아무것도 만들지 않고 exit 0으로 종료**한다. `.omc/`와 `CLAUDE.md`가 걸려 두 번 실패했고, 두 번째는 OMC 훅이 실행 중에 `.omc/state/`를 재생성해서 파일을 옮겨둔 것도 소용없었다. 격리된 임시 디렉터리에서 스캐폴딩한 뒤 결과물만 복사해 해결했다.
**교훈: 백그라운드 명령은 exit 코드가 아니라 산출물 실재로 판정한다.**
