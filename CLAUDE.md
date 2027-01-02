# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요
Next.js 16 App Router + React 19 + Tailwind v4 포트폴리오. BANKAN 2.0.0 브랜드 디자인으로 전면 개편해 2026-12-23에 운영 배포했다.
- `main`에 병합하면 Vercel이 운영에 배포한다. 작업은 `main`에서 새 브랜치를 만들어 하고, 병합과 배포는 사용자가 요청할 때만 한다.
- 개편 전 소스: 로컬 태그 `pre-bankan-redesign`. `git show pre-bankan-redesign:<경로>`로 읽는다.
- 결정과 변경 기록은 `docs/history.md`(로컬 전용)에 남긴다.

## 개발 명령어
`npm run dev` / `npm run build` / `npm start` / `npm run lint` / `npm run pdf`. CI(`.github/workflows/ci.yml`)는 lint → build를 돌린다.

## 디자인 기준
브랜드 저장소는 `/Users/jongyeon/projects/bankan-brand/`다. 내용이 다르면 아래 순서로 따른다.
1. `BANKAN-BRAND-GUIDELINES.md`
2. `docs/website/WEBSITE-DESIGN-SPEC.md`와 `decisions/BDR-20261217-*.md`, `BDR-20261218-WEB-BREAKPOINT.md`
3. 태그 `brand-process-archive`의 `reviews/application/website-final-design/source/site/` — SOMA 시절 자료라 배치 수치만 참고한다. 로고는 현재 `assets/logo/`만 쓴다.

확정 사항
- Home: Header → Hero(인물 사진 배경, BDR-20261228-HERO-PORTRAIT) → Project → About → Principles → Contact → Footer. 메뉴는 Project, About, Contact.
- Journal은 이번 범위에서 제외한다. Velog 링크는 Contact에 둔다.
- `docs/website/previews/` 그림 속 문구와 수치는 쓰지 않는다. 사실과 수치는 태그의 `src/data/`에서 확인한 값만 쓰고, 새 문안은 사용자 확인을 받는다.

## 스타일 규칙
- `src/app/design-tokens.css`는 브랜드 토큰 원본의 복사본이다. **값을 직접 고치지 않는다.** 웹 전용 값은 `globals.css`의 `--web-*`에 둔다.
- 색은 Tailwind 유틸(`bg-bg`, `text-text-muted`, `text-accent`, `border-line`)로만 쓴다. `.tsx`에 hex를 쓰지 않는다.
- 밝은 배경의 글자와 기능 아이콘에 `signature`(#CD8352)를 쓰지 않는다(대비 2.79:1). `accent`가 테마별로 맞는 색을 준다.
- 외곽은 `wrap`(좌우 20/32/64px, 최대 너비 없음), 열은 `site-grid`(4/8/12열)를 쓴다. 전환점은 `md` 768, `lg` 1024.
- 글자·간격·컴포넌트 크기는 `BDR-20261231-SIZE-SYSTEM`과 디자인 지침 7.6.2, 7.6.5, 7.6.11을 따른다. HTML 태그는 문서 구조로, 크기는 강조할 정도로 따로 정한다.
  - 글자는 `text-h1`(섹션·페이지 제목, 프로젝트 이름, 강조 문장), `text-h2`(상세의 장 제목), `text-h3`(전후 수치), `text-h4`(항목 제목), `text-body` 등 규격 이름만 쓴다. 줄 높이가 함께 정해지므로 `leading-*`을 붙이지 않는다.
  - 고른 자리만 1440px부터 커져 2560px에서 멈춘다(2026-12-31 소유자 결정). `globals.css`의 `--web-type-*`를 쓰는 `text-web-*`와 `EditorialLink`의 `fluid`다. 홈의 프로젝트 이름은 `text-web-name`(최대 80px). 설명 글과 상세 본문의 최대 폭도 함께 커진다(520 → 720px, 720 → 960px). 메뉴, 연락처 목록, 구성도, 각주, 푸터, `/print`는 키우지 않는다. Hero는 `web-fit`으로 화면 높이도 본다.
  - 간격은 4·8·12·16·24·32·48·64·96px에서 고른다. 묶음 사이는 `group`, 섹션 위아래는 `section`(`py-section`, `mb-group`)을 쓴다.
  - 링크·아이콘 버튼·목록 줄의 크기는 `--bankan-link-*`, `--bankan-icon-button-*`, `--bankan-list-row-*` 토큰을 쓴다. Hero 제목만 이 규격의 예외다.
- 글꼴: 본문·제목 `font-sans`(Pretendard), 섹션 제목 `font-serif`(Newsreader), 수치·메타 `font-mono`(Geist Mono). Noto Serif KR은 한글 세리프를 실제로 쓸 때 추가한다.
- `next/font`는 family 이름을 새로 만든다. 글꼴은 토큰 문자열이 아니라 `--font-*` 변수로 연결한다.
- 테마는 `<html data-theme>`이 정한다. `layout.tsx`의 인라인 스크립트(첫 페인트 전)와 `ThemeToggle`이 같은 규칙(저장값 → 시스템 설정)을 쓰므로 함께 고친다. `dark:` 변형도 `data-theme`을 따른다.
- 모션은 CSS로 쓰고 시간·easing은 `--bankan-motion-*`·`--bankan-ease-*` 토큰을 쓴다. 섹션 모션 중 토큰으로 빠른 것은 `globals.css`의 `--web-motion-*`를 쓴다. 기본 상태를 최종 모습으로 두고 `prefers-reduced-motion: no-preference`일 때만 움직임을 더한다.
- 섹션 모션은 2026-12-30 소유자 결정이 BDR-20261217-MOTION보다 우선한다. Hero는 열 때 한 번, Project와 상세 첫 화면은 화면에 들어올 때 선과 수치가 한 번, About·Principles는 스크롤 연동(`animation-timeline`), Contact는 hover·초점에 반응한다. 제목의 마침표는 움직이지 않는다.
- 오렌지 경계선은 `SignalLine`을 쓴다(부모에 `relative` 필요). 부모 안의 CSS 애니메이션(전후 수치)도 함께 재생한다.
- 프로젝트 상세를 열고 닫을 때는 이미지가 다음 화면의 자리로 이동한다(2027-01-02 소유자 결정). `ProjectTransition.tsx`와 `globals.css`의 `::view-transition-*`가 맡고, `transitionTypes`를 단 링크에서만 재생된다. 브라우저 뒤로 가기에는 나오지 않는다. 사라지는 쪽의 키프레임 이름(`page-out-open`, `page-out-close`)을 합치지 않는다. 같으면 Safari에서 두 화면이 겹친다. 이 전환은 Playwright WebKit 스크린샷으로 판단하지 않는다.
- 이미지가 도착하기 전에 모션을 재생하면 튀어나온다. 홈과 상세의 대표 이미지는 `PHOTO_SIZES`를 함께 써 같은 파일을 받게 한다.
- 페이지 안의 위치로 이동한 뒤 주소의 해시는 `ClearHash`가 일부러 지운다(2027-01-02 소유자 결정). 링크의 `href`에는 해시를 그대로 둔다.
- 주요 조작 영역은 44px 이상으로 한다.
- 768px 미만 헤더는 로고와 햄버거 버튼만 둔다. 메뉴와 테마 버튼은 `Header.tsx`의 `#site-menu` 하나를 CSS로 배치만 바꿔 쓴다.
- Hero 사진은 CSS 배경이고 테마 2 × 화면 폭 3(768, 1329에서 바뀜) = 6장이다(소유자가 준 AI 보정 사진, "AI 보정 이미지" 표기). 사진마다 인물 위치를 글과 겹치지 않게 맞췄으므로 **제목 문구·크기를 바꾸면 375~3840px에서 겹침을 다시 본다.** 폭 구간을 바꾸면 `Hero.module.css`와 `Hero.tsx`의 `PRELOADS`를 함께 고친다.
- Hero는 어느 화면에서도 첫 화면 한 장(`100svh − 헤더 높이`)에 담긴다. 제목·여백이 화면 높이에도 맞춰 줄고, 768px 미만은 글 아래 남은 높이를 사진 띠가 채운다. 헤더 높이를 바꾸면 `--fold`를 함께 고치고 낮은 화면(1024×600, 375×667)에서 다시 본다.
- Hero 제목은 1329px부터 폭 기준 상한 없이 `max(128px, 8.9vw)`이되, 화면 높이가 낮으면 그보다 줄어든다(2026-12-23, 12-29 소유자 결정).

## 검증
- 시각 변경은 수치 측정과 **스크린샷을 직접 여는 확인**을 모두 한다. 숫자만 보고 통과로 보고하지 않는다.
- 기준 폭: 375 / 767 / 768 / 1023 / 1024 / 1440, 라이트와 다크. 배포 전에는 1920과 2560 이상도 본다.
- `npm run lint && npm run build`가 경고 없이 통과해야 한다.

## Next 16 주의점
- `next/image`의 `priority`는 deprecated다. `loading="eager"`와 `fetchPriority="high"`를 쓴다.
- 에러 경계의 prop은 `reset`이 아니라 `retry`다. `global-error.tsx`는 자체 `<html>`/`<body>`가 필요하다.
- 중첩 metadata의 `openGraph`·`twitter`는 병합되지 않고 통째로 교체된다. 상세에서 `siteName`·`locale`을 다시 준다.
- canonical은 루트와 상세 둘 다 선언한다. 루트만 두면 상세가 홈의 중복으로 처리된다.
- OG 이미지에 한글을 쓰면 글꼴을 직접 넘긴다(`pretendard` 패키지의 otf). 빠지면 macOS에서는 멀쩡해 보여도 리눅스 빌드에서 깨진다.
- 라우트를 지운 뒤 타입 검사가 옛 경로를 찾으면 `.next/dev`를 지우고 다시 빌드한다.

## 바꿀 때 깨지면 안 되는 것
- `siteUrl` 3단 폴백, 루트·상세 canonical, Search Console 인증값, JSON-LD
- sitemap, robots, OG 이미지, 404, 에러 화면, 파비콘
- 기존 URL `/projects/stackd`, `/projects/scored`, `/qr`
- `src/data/profile.ts`의 `email` 입력. 비어 있으면 Contact의 이메일 복사 버튼이 나오지 않는다

## 구조
- `src/data/` 글과 수치(`profile.ts` 브랜드 문안과 링크, `projects.ts` 사례). `src/components/` 화면 조각. `src/lib/site.ts` 사이트 주소와 공통 메타데이터.
- 상세 본문의 장은 `projects.ts`의 `CHAPTERS`가 정한다. 시스템 아키텍처 구성도는 `architecture` 값을 `Architecture.tsx`가 "핵심 기능" 뒤에 그린다. 수치를 고치면 태그의 원본과 대조한다.
- 수치에는 측정 기준과 한계를 함께 적는다. 판정 기록의 원본은 `stackd/docs/kill-criteria-verdict.md`와 `scored/docs/PLAN.md`다.
- `public/portfolio.pdf`는 `npm run pdf`가 `/print` 화면을 로컬 Chrome으로 인쇄해 만든다. **`src/data/`의 글이나 수치를 바꾸면 다시 만들어 함께 커밋하고, 열어서 쪽 나눔을 본다.** `/print`는 이메일이 글자로 드러나 배포본에서는 404다.
- **2027-01-04 Stackd 2.0 판정 뒤** `projects.ts`의 "진행 중인 2.0" 항목과 `status`를 고친다.
- `opengraph-image.tsx`는 CSS 변수를 못 읽어 토큰 색을 옮겨 적었다. 토큰이 바뀌면 함께 고친다.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
