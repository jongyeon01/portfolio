# 포트폴리오 개발 계획 — resume 컬러 통일 + GSAP 스크롤 시퀀스

**상태**: pending approval (Critic REVISE 지적사항 반영 완료 — §12 변경 이력)
**작성일**: 2026-08-04
**대상**: `/Users/jongyeon/projects/personal/portfolio` (그린필드, `origin` = `github.com/kjjyyy01/portfolio`)
**컬러 원본**: `/Users/jongyeon/projects/personal/resume/src/app/globals.css:3-20`

---

## 1. 요구사항 요약

| # | 요구사항 | 판정 기준 |
|---|---|---|
| R1 | resume와 포인트/메인 컬러 완전 통일 (**최우선**) | `:root` 토큰 6종이 resume와 문자열 일치. **토큰 값을 바꿔야 할 근거가 생기면 resume 원본과 함께 바꾼다** — 일치가 기준이지 특정 값이 기준이 아니다 (2026-08-04 `--color-text-muted` `#737373`→`#757575`, WCAG AA 미달 해소) |
| R2 | 섹션은 Hero / Project / Contact 3개만 | **메인 페이지 기준.** `page.tsx`에 3개 섹션 컴포넌트만 조립. 프로젝트 상세는 섹션이 아니라 별도 라우트(`/projects/[slug]`)이므로 R2 밖이 아니라 R2와 무관하다 (2026-08-04 R8 추가) |
| **R8** | **프로젝트 클릭 → 상세 페이지** | 메인 목록은 **기간·이름·대표 이미지만** 노출. 상세는 `/projects/[slug]` 라우트 |
| R3 | GSAP만으로 역동적 스크롤 시퀀스 | 애니메이션 라이브러리 의존성이 `gsap`, `@gsap/react` 뿐 |
| R4 | 명시된 GSAP 기능 적극 활용 | ScrollTrigger·ScrollSmoother·SplitText·ScrambleText·Flip·DrawSVG·CustomEase·Observer·matchMedia **전부 실사용**(선택 없음) |
| R5 | 아이콘 전부 react-icons | 아이콘 목적의 직접 작성 `<svg>` 0건 |
| R6 | Next.js + TypeScript + Tailwind CSS + GSAP | Next 16 / React 19 / Tailwind v4 **버전 고정** |
| R7 | 진입 시 프리로더 필수 | 실제 에셋 로딩 진행률 표시 후 Hero로 연결 |

---

## 2. 컬러 시스템 (R1 — 최우선, 타협 없음)

### 2.1 이식 범위

resume `globals.css`에서 **복사할 것**과 **복사하지 않을 것**을 명시한다. 파일 전체 복사 금지.

| 원본 행 | 내용 | 조치 |
|---|---|---|
| `3-11` | `:root` 토큰 6종 | **그대로 복사** (재타이핑 금지 — 오타 = R1 위반) |
| `13-20` | `@theme inline` | **그대로 복사** — Tailwind v4가 `bg-bg`/`text-accent`/`border-border` 유틸 생성 |
| `22-24` | `html { scroll-behavior: smooth }` | **제외** — ScrollSmoother와 충돌 |
| `27-39` | reduced-motion `animation-duration: .01ms !important` | **그대로 복사. `#preloader` 재선언은 하지 않는다** — K16 페일세이프는 `duration 0s / delay 10s`이고 reduced 블록은 duration만 건드리므로 조기 발화가 애초에 없다. 재선언하면 delay 10s + duration 10s가 되어 페일세이프가 20초까지 늘어진다(§8 K16) |
| `41-44` | `body` 배경·텍스트 | 복사 |
| `47-57` | 앰비언트 광원 | 복사하되 **`body::before` → 독립 레이어 `#ambient`로 이동** (P7 / P15 / §5.3) |
| `60-70` | `.glow-accent`, `.text-gradient-accent` | 복사 |
| `73-88` | 스크롤바 | 복사 |
| `103-106` | `::selection` | 복사 |
| `91-100` | `.section-divider` | **제외** — 포트폴리오는 resume의 섹션 행 골격을 쓰지 않음 |

### 2.2 accent 파생 규칙

| 항목 | 규칙 |
|---|---|
| 강조 텍스트 | `.text-gradient-accent` (`#ffa04d → #f17400 → #ff8c1a`) |
| 글로우 | `.glow-accent` |
| 태그·배지 | 원색 금지 → `border-accent/25` + `bg-accent/[0.07]` + `rounded-[5px]` (pill 금지) |
| 헤어라인 | `border-border` 단일 토큰 (`white/10` 등 임의값 금지) |

**색은 Tailwind 유틸리티로만 쓴다.** `.tsx`에 hex·rgba 리터럴 0건 (§9 grep으로 판정). 동적 색이 필요하면 CSS 커스텀 프로퍼티(`--mx`, `--my`)만 JS로 갱신한다.

### 2.3 포트폴리오에서 달라지는 점

색 토큰·파생 규칙만 이식하고 **레이아웃 골격(12-column 행 그리드, SideNav, 더블 베젤 카드)은 이식하지 않는다.** 포트폴리오는 풀블리드 시네마틱 레이아웃이다.

**폰트는 통일**: 제목 Syne / 본문 Outfit. 두 사이트가 같은 사람의 것으로 읽혀야 한다.

**스크롤 감각 차이는 의도된 것**: resume는 Lenis, 포트폴리오는 ScrollSmoother. R3(GSAP만)이 하드 요구사항이므로 Lenis를 쓸 수 없다.

---

## 3. 기술 스택 & 의존성

```
next@16  react@19  typescript@5  tailwindcss@4  @tailwindcss/postcss
gsap@^3.13  @gsap/react  react-icons@^5
```

Phase 0은 `npx create-next-app@16`으로 **메이저 고정**한다 (`@latest`는 시간이 지나면 다른 메이저를 설치 — R6 위반).

**GSAP 3.13+ (2025.04~)는 SplitText·DrawSVG·ScrollSmoother·ScrambleText 포함 전 플러그인이 공개 npm `gsap` 패키지에 들어 있고 무료다.** Club 등록 불필요.

**추가하지 않는 것**: Lenis, framer-motion, lottie, three.js, 상태관리, CMS.

---

## 4. 파일 구조와 클라이언트 경계

```
src/
  app/
    layout.tsx        Server — 폰트 등록, metadata
    page.tsx          Server — 3섹션 조립 (메인)
    globals.css       resume 토큰 이식 (§2.1)
    projects/[slug]/page.tsx   Server — 상세 (R8, §6.4)
  components/
    Preloader.tsx     "use client" — 진입 프리로더 (R7, 메인 전용)
    Hero.tsx          "use client"
    Projects.tsx      "use client" — 메인 목록(기간·이름·이미지)
    ProjectDetail.tsx "use client" — 상세 본문 + Flip 인계 (§6.4)
    Contact.tsx       "use client"
    SmoothScroll.tsx  "use client" — ScrollSmoother 기동
  data/
    profile.ts        경계 없음 — 직렬화 가능한 순수 객체
    projects.ts       경계 없음 — 메인용 필드 + 상세용 필드
  lib/
    gsap.ts           "use client" — 플러그인 등록 + 모션 상수 단일 출처
public/
  projects/*.webp     사전 최적화 완료 (§7 Phase 0에서 전략 확정)
docs/
  history.md
CLAUDE.md
```

**경계 규칙 (P6)**

| 파일 | 경계 | 금지 사항 |
|---|---|---|
| `layout.tsx`, `page.tsx` | Server | **`lib/gsap.ts` import 금지** — 모듈 스코프에서 `registerPlugin`·`CustomEase.create`가 실행되므로 서버에서 돌면 안 된다. `DUR` 상수가 필요해도 서버 컴포넌트로 끌어오지 않는다 |
| `lib/gsap.ts` | `"use client"` 최상단 | — |
| 섹션 컴포넌트 전부 | `"use client"` | **`next/dynamic(..., { ssr: false })` 금지** — 프리로더가 서버 마크업에 있어야 플래시가 안 난다(K14) |
| `data/*.ts` | 경계 없음 | 함수·클래스 export 금지 |
| `projects/[slug]/page.tsx` | Server | `generateStaticParams`로 **전 슬러그 프리렌더** — CMS가 없으므로 정적 배포를 유지한다. 없는 슬러그는 `notFound()` |

**라우트가 생기면서 정해지는 것 (R8)**

| 항목 | 규칙 | 이유 |
|---|---|---|
| `SmoothScroll`·`Preloader`의 위치 | `layout.tsx`가 아니라 **메인 `page.tsx`에만** | 상세까지 ScrollSmoother를 물리면 라우트 전환마다 wrapper를 재생성해야 한다(§5.2 함정 5). 상세는 네이티브 스크롤로 충분하고, 그래야 Flip 인계도 단순해진다 |
| 프리로더 발화 | **메인 진입 시에만** | 진행률 대상이 "썸네일 전체"인데(§6.0) 상세 화면과는 무관하다. 상세 URL 직접 진입에 띄우면 관계없는 에셋을 기다리는 꼴 |
| 상세의 고정 요소 | 없음 | wrapper가 없으므로 §5.3 z-index 지도는 메인에만 적용된다 |

파일 13개. 커스텀 커서는 §10 미결이므로 트리에 포함하지 않는다.

---

## 5. GSAP 기반 (`lib/gsap.ts` 단일 출처)

```ts
"use client";

// 플러그인 등록 — 앱 전체에서 이 파일만 import
gsap.registerPlugin(
  useGSAP, ScrollTrigger, ScrollSmoother,
  SplitText, ScrambleTextPlugin, DrawSVGPlugin,
  Flip, Observer, CustomEase
);

// 하우스 이징 — 사이트 전체가 이 둘만 사용
export const EASE = {
  settle: CustomEase.create("settle", "0.16,1,0.3,1"),   // 등장·정착
  swift:  CustomEase.create("swift",  "0.4,0,0.2,1"),    // UI 반응
};

// 시간 상수 — 컴포넌트에 duration 리터럴 금지
export const DUR = {
  quick: 0.16,           // hover·press 등 UI 즉답
  base:  0.28,           // 일반 등장
  hero:  0.9,            // 히어로 1회성 연출
  preloadMin: 0.6,       // 프리로더 최소 노출 하한
  preloadTimeout: 8,     // 프리로더 강제 퇴장 (K11)
  handoffOverlap: 0.35,  // 프리로더 퇴장 ↔ Hero 등장 겹침
};
export const STAGGER = { char: 0.02, line: 0.08, row: 0.06 };
```

**ScrollToPlugin은 등록하지 않는다** — §5.2에서 `ScrollSmoother.scrollTo` 대신 `maxScroll`을 쓰기로 했으므로 사용처가 없다(K9 번들 대응).

**규칙**: UI 반응 애니메이션은 300ms를 넘기지 않는다. 스크럽 연동은 스크롤 거리가 시간이므로 이 제한 밖이다.

### 5.1 3분기 — `gsap.matchMedia()`

```ts
const mm = gsap.matchMedia();
mm.add({
  // 폭만으로는 기기를 못 가른다 — 포인터 정밀도를 함께 본다
  isDesktop: "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  // 좁은 화면 '또는' 거친 포인터 = 폰·태블릿(가로 포함)·좁게 연 데스크톱 창
  isMobile:  "(prefers-reduced-motion: no-preference) and (max-width: 1023px), (prefers-reduced-motion: no-preference) and (pointer: coarse)",
  reduced:   "(prefers-reduced-motion: reduce)",
}, (ctx) => { /* 분기별 타임라인 */ });
```

- **reduced**: pin·scrub·수평 스크롤 미적용, 요소는 최종 상태로 즉시 표시. **레이아웃 성격의 `position: fixed`도 해제한다**(§6.3 Contact) — `clearProps`는 GSAP가 설정한 인라인 스타일만 되돌리므로 CSS의 fixed는 클래스 토글로 직접 꺼야 한다.
- **isMobile**: 수평 핀 → 세로 스택. 커서·마그네틱·패럴랙스 비활성. **ScrollSmoother도 기동하지 않는다**(§5.2 함정 6) — 터치는 기본값 `smoothTouch: 0`이라 스무딩 이득이 없는데 wrapper의 `fixed`만 떠안는다.

**기기 매트릭스 — 폰·태블릿·데스크톱을 모두 커버한다 (필수)**

| 기기 | 대표 폭 | 포인터 | 분기 | 스무더 | 수평 핀 | hover 연출 |
|---|---|---|---|---|---|---|
| 폰 세로 | 375–430 | coarse | `isMobile` | X | 세로 스택 | X |
| 폰 가로 | 667–932 | coarse | `isMobile` | X | 세로 스택 | X |
| **태블릿 세로** | 768–834 | coarse | `isMobile` | X | 세로 스택 | X |
| **태블릿 가로** | **1024–1366** | **coarse** | **`isMobile`** | **X** | 세로 스택 | X |
| 데스크톱 | ≥1024 | fine | `isDesktop` | O | 수평 핀 | O |
| 좁게 연 창 | <1024 | fine | `isMobile` | X | 세로 스택 | X |
| 모션 최소화 | 전부 | 전부 | `reduced` | X | X (최종 상태) | X |

**폭만으로 가르면 안 되는 이유**: 태블릿 가로는 **1024px를 넘는 터치 기기**다. 폭 기준 `min-width: 1024px`만 쓰면 이 기기가 데스크톱 분기로 들어가 ScrollSmoother·커서·마그네틱을 전부 받는다 — 스무딩 이득은 `smoothTouch: 0`이라 0인데 `fixed` wrapper의 부작용(§5.2 함정 6)만 떠안고, 커서 연출은 터치에서 발화 지점이 없다. 그래서 `isDesktop`에 **`(pointer: fine)`을 AND로** 걸고, `isMobile`은 "좁은 화면 **또는** 거친 포인터"의 **OR(콤마 목록)**로 정의해 두 분기 사이에 빈 구간이 생기지 않게 한다.

> 콤마 목록을 쓰는 이유: CSS Level 4의 `(A or B)` 괄호 문법은 Safari 16.4 미만에서 무시된다. 무시되면 그 기기는 **어느 분기에도 안 걸려 애니메이션이 통째로 사라진다**. 콤마는 전 브라우저가 이해한다.

**CSS 반응형 구현 규칙 — Tailwind 브레이크포인트만 쓴다**

| 상황 | 쓰는 것 | 쓰지 않는 것 |
|---|---|---|
| 기기별 **구조 분기**(세로↔가로, 열 수, 표시·숨김) | **Tailwind 내장 브레이크포인트 접두사** — `sm`/`md`/`lg`/`xl`/`2xl` 중 **상황에 맞는 것** | `.tsx`의 `@media`, `min-[900px]:`·`max-[1100px]:` 같은 임의값, `globals.css`의 손수 짠 미디어 쿼리, `@theme`에 새 브레이크포인트 추가 |
| 폭에 따라 **연속적으로** 변하는 값(크기·여백) | `clamp()` 토큰(`--spacing-gutter`, 타입 스케일, `.text-fit-display`) | 브레이크포인트마다 크기를 계단식으로 재지정 |
| **JS 분기에 종속된** 스타일 | `matchMedia` 분기가 붙이는 클래스(`#contact.is-fixed`) | `lg:fixed` — 아래 경고 참조 |

**브레이크포인트는 Tailwind가 기본 제공하는 5개 안에서만 고른다.** 새 값을 정의하거나 임의값을 쓰면 기기 매트릭스와 어긋난 경계가 하나 더 생긴다. 기본값 대응: `sm` 640 / `md` **768 = 태블릿 세로** / `lg` **1024 = 태블릿 가로·데스크톱 경계** / `xl` 1280 / `2xl` 1536.

- **`lg:` 경계(1024px)와 `MQ.isDesktop`의 `min-width`는 같은 숫자다.** 한쪽을 바꾸면 반드시 다른 쪽도 바꾼다 — 어긋나면 CSS 레이아웃과 애니메이션 분기가 서로 다른 기기에서 켜진다.
- **⚠ `lg:`는 "데스크톱"이 아니라 "폭 1024 이상"이다.** 태블릿 가로가 여기 걸린다. CSS만으로는 포인터 정밀도를 레이아웃 유틸에 반영할 수 없으므로, **터치 여부에 따라 갈려야 하는 스타일은 `lg:`가 아니라 JS 분기의 클래스 토글로 건다**(§6.3 `#contact`가 그 예). 폭만으로 충분한 것(단 열 → 두 열, 여백 증가 등)만 `lg:`를 쓴다.
- 모든 GSAP 호출은 `useGSAP(() => {...}, { scope: ref })` 안에서만 (React 19 Strict Mode 이중 마운트 자동 정리).

### 5.2 ScrollSmoother

```tsx
ScrollSmoother.create({ wrapper: "#smooth-wrapper", content: "#smooth-content", smooth: 1, effects: true });
```

**함정**
1. `position: fixed` 요소를 `#smooth-content` **안에** 두면 좌표가 어긋난다 — wrapper가 fixed이고 content에 `y` transform이 걸리므로 하위 fixed의 기준계가 붕괴한다. 고정 요소(프리로더·커서·리빌 푸터)는 wrapper **바깥**.
2. wrapper 바깥 고정 요소로 `scrollTo()`를 호출하면 클릭마다 조금씩만 이동한다. Contact 네비는 `ScrollTrigger.maxScroll(window)`로 이동.
3. `smooth`가 크면(1.5+) 반응이 없는 것처럼 느껴진다. **1 이하**에서 시작.
4. **`paused`는 인스턴스 메서드다.** `ScrollSmoother.paused(true)`(X) → `ScrollSmoother.get()?.paused(true)`(O).
6. **wrapper가 `fixed`가 되는 순간 바깥의 `static` 요소는 문서 최상단에 깔린다.** wrapper가 흐름에서 빠지고 `body` 높이는 콘텐츠 높이로 고정되므로, wrapper 뒤에 오는 `#contact`가 문서 y=0으로 흘러 커튼 밑에 영구히 가린다(Phase 2 실측: 최하단에서도 `top: -2136px`). **wrapper 바깥 요소는 `fixed`이거나, 스무더를 켜지 않거나 둘 중 하나다** — 그래서 스무더는 `isDesktop`에서만 기동하고 같은 분기가 `#contact`를 `fixed`로 만든다.
5. **App Router 클라이언트 네비게이션과 공존하지 않는다.** ScrollSmoother는 `body.style.height`를 직접 잡고 `#smooth-content`에 transform을 건다. 라우트가 바뀌어 content가 통째로 교체되면 이 값들이 이전 페이지 기준으로 남아 스크롤 범위가 깨진다. **그래서 ScrollSmoother는 메인 `page.tsx`에서만 기동한다**(§4) — 상세로 나갈 때 언마운트되며 `kill()`되고, 돌아오면 새로 만들어진다. `layout.tsx`에 두면 이 문제를 직접 떠안는다.

### 5.3 z-index 지도

| 레이어 | z-index | 위치 |
|---|---|---|
| `#preloader` | 50 | wrapper 바깥 |
| `#cursor` (도입 시) | 40 | wrapper 바깥 |
| `#ambient` (광원) | 20 | **wrapper 바깥 독립 `fixed` div — 콘텐츠 위 오버레이**(아래 P15-2) |
| `#smooth-wrapper` | 10 | 안의 **커튼 div가 불투명**(`bg-bg`), `#smooth-content` 자체는 배경 없음 |
| `#contact` (fixed) | 1 | wrapper 바깥, **isDesktop 분기에서만** |

**P15-2 — 광원이 콘텐츠 위로 올라간 이유 (2026-08-04, Phase 2 실측)**

리빌 푸터(§6.3)는 **불투명한 커튼**이 전제다. 커튼이 없으면 `z-1` 푸터가 Hero·Projects 뒤로 내내 비쳐 보인다. 그런데 콘텐츠를 불투명하게 만드는 순간 `z-0` 광원이 영영 가려진다 — 원래 지도의 두 규칙(투명 콘텐츠 / 리빌 푸터)은 **양립 불가**였다.

- 광원을 `z-20` 오버레이로 올린다. 알파 3~9% 그라디언트라 텍스트 위에 얹혀도 식별되지 않고 `pointer-events: none`이라 클릭도 통과한다
- 커튼은 `#smooth-wrapper`도 `#smooth-content`도 아닌 **콘텐츠 섹션을 감싼 div**다. wrapper는 ScrollSmoother가 뷰포트에 붙박아 영영 안 걷히고, content에 배경을 주면 스페이서 구간까지 덮어 푸터가 드러나지 않는다
- **히트 테스트**: `#smooth-wrapper`·`#smooth-content`는 `pointer-events: none`, 커튼 div만 `auto`. 그러지 않으면 뷰포트를 덮은 wrapper가 드러난 푸터의 클릭을 가로챈다

**P15 — 광원을 `#smooth-content::before`에 두면 안 되는 이유**

`transform`이 걸린 요소는 하위 `position: fixed`의 containing block이 된다. **의사요소도 예외가 아니다.** ScrollSmoother는 `#smooth-content`에 `translateY`를 걸므로 `#smooth-content::before { position: fixed }`는 화면이 아니라 콘텐츠에 고정되어 **본문과 함께 스크롤된다.** 함정 1(§5.2)이 그대로 적용되는데 광원만 예외로 뒀던 셈이다.

- 광원은 wrapper **바깥** `#ambient`(`fixed; inset:0; z-index:0; pointer-events:none`)로 뺀다
- 배경색은 `body`가 담당하고 `#smooth-content`에는 배경을 **주지 않는다** — 주면 광원이 다시 가려진다. wrapper가 `z-index:10`이므로 콘텐츠는 광원 위에 자동으로 온다
- 부수 효과: 광원이 `#smooth-content` 존재에 의존하지 않으므로 **Phase 1(ScrollSmoother 이전)부터 실제 화면에 보인다**

---

## 6. 진입 + 섹션별 시퀀스 (R3·R4·R7)

### 6.0 Preloader (R7)

**원칙: 진행률은 실제 로딩값이다.** 가짜 타이머로 0→100을 굴리면 빠른 회선에서는 불필요한 대기가, 느린 회선에서는 100% 도달 후 빈 화면이 남는다.

**진행률과 퇴장 조건은 분리한다** (시간을 진행률에 섞으면 "실제 로딩값"이 아니게 된다):

```
progress = settled / (이미지 수 + 1)      // +1 = document.fonts.ready
퇴장 시점 = max(progress===1 도달, 진입 + DUR.preloadMin)
          단 진입 + DUR.preloadTimeout 에는 무조건 퇴장
강제 퇴장 시: 카운터를 DUR.base 동안 100까지 채운 뒤 커튼 시작
```

- 이미지 로드는 `Promise.allSettled` — **reject도 진행으로 카운트**한다(K11).
- 대상 이미지는 `data/projects.ts` 썸네일뿐이다. **Hero에는 이미지가 없다** — §6.1·§13이 정의하는 Hero는 타이포그래피 전용이고, "한 화면에 디스플레이 티어 하나만"(§13.3)이 그 근거다. 따라서 `data/profile.ts`에 이미지 필드를 두지 않는다. **프리로더가 로드하는 URL과 실제 렌더 URL이 같아야 한다** — 그래서 `next/image`는 `unoptimized`로 쓰고 webp는 사전 최적화한다(§7 Phase 0에서 확정). `/_next/image?url=...` 경유 시 이미지를 두 번 받고 진행률이 화면과 무관해진다.

**연출**

| 요소 | GSAP 기능 | 사양 |
|---|---|---|
| 카운터 | `gsap.to(obj, {value})` + `onUpdate` | `00`→`100`, Syne `tabular-nums`, `clamp(4rem, 14vw, 12rem)`. 진행률 갱신마다 현재값→목표값을 `DUR.base`/`swift`로 트윈(숫자 튐 방지) |
| 진행 라인 | **DrawSVG** | 화면 폭 accent 라인, 카운터와 동일 진행률 |
| 이름/역할 | **SplitText** chars | 카운터 위 소형 라벨, `STAGGER.char` |
| 퇴장 | 코어 타임라인 | ① 카운터·라벨 `y:-40, opacity:0` → ② 커튼 `clipPath: inset(0 0 0% 0)` → `inset(0 0 100% 0)`, `DUR.hero`, `settle` |
| Hero 인계 | 타임라인 체이닝 | 퇴장 타임라인의 `-=DUR.handoffOverlap` 지점에서 Hero 타임라인 시작 |

**구조**

- `#preloader`는 wrapper **바깥** `fixed; z-index: 50`. **서버 마크업에 포함**하고 초기 표시 상태를 CSS로 준다(K14).
- 스크롤 잠금은 `ScrollSmoother.get()?.paused(true)` **하나로 충분**. `paused(true)`가 `wheel/touch/scroll`을 `preventDefault`로 가로챈다. `<body> overflow:hidden`은 ScrollSmoother가 `body.style.height`로 스크롤 범위를 만드는 것과 상호작용하므로 **추가하지 않는다**.
- 프리로더 활성 중 `#smooth-wrapper`에 **`inert`** 속성 — 없으면 Tab이 보이지 않는 링크로 들어간다(네이티브 속성, 라이브러리 불필요).
- 마운트 시 `history.scrollRestoration = "manual"`, 잠금 해제 직전 `ScrollSmoother.get()?.scrollTo(0, false)` → **`ScrollTrigger.refresh()`**. 새로고침/뒤로가기의 스크롤 복원이 남아 있으면 Hero 등장이 이미 지나간 위치에서 재생된다.
- Hero 콘텐츠는 프리로더 뒤에서 이미 마운트·레이아웃 완료. `display:none`으로 숨기면 SplitText가 줄바꿈을 못 잰다.
- 재방문 스킵(`sessionStorage`) 없음 — 두 번째 방문에서 연출이 사라지면 고장난 것으로 읽힌다.

**reduced 분기**: 커튼·카운터 트윈 없이 완료 시 `opacity 0` 즉시 제거. 진행률은 텍스트만 갱신(`role="status"` `aria-live="polite"`).

### 6.1 Hero

풀뷰포트. 대형 스테이트먼트 헤드라인 + 역할 라벨 + 스크롤 힌트. **이미지 없음 — 타이포그래피 전용.**

**크기·서체는 §13.3 토큰(`display-hero`)이 단일 출처다.** §6은 모션만 정의하며 치수를 재선언하지 않는다.

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
| 헤드라인 등장 | **SplitText** (`type:"lines,chars"`, `mask:"lines"`) | chars `y:110%→0`, `STAGGER.char`, `settle`, `DUR.hero`. **마운트가 아니라 프리로더 퇴장이 트리거** — `paused:true`로 만들어 두고 인계받는다 |
| 강조 단어 | `.text-gradient-accent` + `.glow-accent` | 이름/핵심 단어 1곳 |
| 역할 라벨 | **ScrambleText** | `"FRONTEND DEVELOPER"`로 정착, chars `"XO01"` |
| 스크롤 힌트 | 코어 tween `repeat:-1, yoyo:true` | y 6px 왕복, reduced 시 미기동 |
| 커서 추적 광원 | `gsap.quickTo` + **Observer** | **`.tsx`에서 색을 만들지 않는다** — 광원은 `globals.css` 클래스로 정의하고 JS는 `--mx`/`--my` 커스텀 프로퍼티만 갱신. `(pointer:fine)` 전용 |
| 퇴장(스크럽) | **ScrollTrigger** `pin` + `scrub:true` | 1.2화면 핀 → `scale 1→1.35`, `opacity 1→0`, chars가 위로 흩어짐(`gsap.utils.random`) |

Hero는 "사라지는" 게 아니라 **관통해 들어가는** 느낌 — scrub로 사용자가 속도를 지배한다.

### 6.2 Project

**수평 핀 트랙은 채택하지 않는다.** 레퍼런스 k3studios도 세로 카드 갤러리다 — 수평 트랙은 yourwave·clevante의 문법이었다. 세로로 가면 **K4(모바일 스크롤 방향 충돌)·K8(핀 중첩)·K15(트랙 x 미갱신)·P1(핀 구간 패럴랙스 무효)·P2(invalidateOnRefresh)가 전부 소멸**하고, 프로젝트가 1개든 20개든 같은 레이아웃이 늘어나기만 한다.

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
**메인 목록은 기간·이름·대표 이미지만 노출한다 (R8).** 나머지(역할·스택·설명·본문)는 전부 상세 페이지(§6.4)로 간다. 표시 항목이 균일해졌으므로 **featured / 컴팩트 2단 구성은 폐기하고 균일한 세로 목록 하나만 둔다**(§13.6).

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
| 행 등장 | **ScrollTrigger** (핀 없음) | 항목별 개별 트리거, `y:48→0`, `opacity 0→1`, `settle`, `DUR.base`, `once: true` |
| 이미지 패럴랙스 | ScrollSmoother `effects` | `data-speed="0.9"` — **핀이 없으므로 정상 동작한다**(핀 활성 중 조기 반환 문제 소멸) |
| 제목 | **SplitText** lines + mask | 전 항목 동일 처리(2단 구성이 없어졌으므로 예외 없음) |
| 진행 게이지 | **DrawSVG** | 섹션 좌측 세로 accent 라인, 섹션 스크롤 진행률 scrub |
| 위치 카운터 | `onUpdate` + `gsap.utils.snap` | `01 / NN` — `projects.length` 파생. **n=1이면 렌더하지 않는다**(`01 / 01`은 정보가 아니다) |
| 호버 | `gsap.quickTo` + `(hover:hover) and (pointer:fine)` 게이트 | 이미지 `opacity 0.85→1`, `DUR.quick`. **scale 미사용**(§13.7) |
| **상세 전환** | **Flip** (R4 충족 지점) | 행 클릭 → 대표 이미지가 상세 히어로 자리로 이어진다. 구현은 아래 |

**Flip 라우트 전환 — 이것이 R4의 Flip 요건을 충족하는 유일한 지점이다**

라우트가 바뀌면 원본 DOM이 사라지므로 `Flip.getState()` 결과를 그대로 `Flip.from()`에 넘길 수 없다. **클론을 매개로 두 페이지를 잇는다.**

```
① 행 클릭 → 대표 이미지의 Flip.getState() 캡처
② 같은 이미지를 wrapper 바깥 fixed 클론으로 띄운다 (원본 위에 정확히 겹침)
③ 클론을 상세 히어로의 최종 좌표로 Flip.fit() — DUR.hero / settle
④ 트윈과 동시에 router.push("/projects/[slug]")
⑤ 상세 페이지의 히어로 이미지가 마운트되면 클론 제거
```

**전제 조건**
- **메인 썸네일과 상세 히어로가 같은 `src`여야 한다.** 다르면 ⑤에서 이미지가 바뀌며 튄다. §6.0의 `unoptimized` 결정이 여기서도 값을 한다 — 같은 URL이라야 브라우저 캐시가 재요청 없이 그려낸다
- 클론은 `#smooth-wrapper` **바깥**(§5.2 함정 1). 안에 두면 transform 기준계가 무너진다
- `router.push` 전에 `ScrollSmoother.get()?.paused(true)` — 전환 중 스크롤이 좌표를 흔든다
- **reduced 분기: Flip 없이 즉시 이동.** 클론도 만들지 않는다
- **뒤로가기**는 Flip을 역재생하지 않는다. 브라우저 뒤로가기는 즉시성이 기대되고, 역방향 클론을 유지하려면 상세 이미지 좌표를 세션에 실어야 해서 비용 대비 이득이 없다

### 6.3 Contact

**분기 전제**: `#contact`의 `position: fixed`는 **`isDesktop` 분기에서 클래스 토글로만** 부여한다. CSS 기본값은 `static`. `isMobile`·`reduced`에서는 문서 흐름에 그대로 두고 스페이서를 제거한다 — fixed가 남으면 reduced에서 Contact가 본문을 덮은 채 고정된다.

**레이아웃은 Phase 2, 연출은 Phase 5.** 스무더를 켜는 순간 static인 Contact가 화면에서 사라지므로(§5.2 함정 6) 고정 배치·스페이서·커튼은 Phase 2가 함께 확정한다. 스페이서 높이는 **Contact 실측 높이**를 `ResizeObserver`로 따라간다 — 이메일이 `.text-fit-display`라 뷰포트 폭에 따라 높이가 변하고, 폰트 로드 시점에도 한 번 바뀐다. 높이 갱신 뒤 `ScrollTrigger.refresh()`로 스무더의 스크롤 범위를 다시 계산한다.

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
| 리빌 푸터 | ScrollTrigger `scrub` | wrapper 바깥 fixed로 깔고 본문이 걷히며 드러남. 스페이서로 스크롤 거리 확보 |
| 드리프트 | `scrub` transform | `y: 64 → 0`. 고정 요소가 완전히 정지해 보이면 "멈춘 것"으로 읽힌다 |
| 대형 이메일 | **SplitText** words + mask | `y:100%→0`, `STAGGER.line` |
| 밑줄 | **DrawSVG** | hover 시 accent 밑줄, `DUR.quick` |
| 마그네틱 버튼 | `gsap.quickTo` + **Observer** | 반경 내 최대 12px 추종, 이탈 시 `settle` 복귀. `(pointer:fine)` 전용 |
| 소셜 링크 | **react-icons** (`fa6`/`si`) | resume `Footer.tsx:6-11`의 label→`IconType` 매핑 패턴 재사용 |
| 복사 피드백 | 코어 tween | 클립보드 복사 + "COPIED" 배지 `DUR.quick` |

### 6.4 프로젝트 상세 (R8)

`/projects/[slug]`. **ScrollSmoother도 프리로더도 없다**(§4) — 네이티브 스크롤이다.

| 영역 | 내용 | 연출 |
|---|---|---|
| 히어로 이미지 | 대표 이미지, 콘텐츠 전폭 16:9 | 메인에서 Flip 클론이 안착하는 자리(§6.2). 첫 페인트에 최종 위치·크기로 있어야 한다 |
| 제목 | `display-section`, 영문 대문자 | **SplitText** lines + mask, `settle` |
| 메타 | `기간 · 역할 · 스택` | `meta` 티어, 통짜 페이드 |
| 개요 | `lead`, 한글, 52ch | 무엇을 만들었고 **무엇이 어려웠는지**(§13.9) |
| 본문 | 문단 배열, `body`, 62ch | ScrollTrigger 개별 페이드, `once: true` |
| 태그 | 스택 배지 | §2.2 규격 |
| 외부 링크 | 라이브·저장소 | `react-icons`, §13.7 상태 |
| 돌아가기 | `← WORK` | 메인 `#work`로. **`router.back()`이 아니라 `Link href="/#work"`** — 상세로 직접 진입한 방문자에게 `back()`은 사이트 밖으로 나간다 |

**상세에서 하지 않는 것**: 프로젝트 간 이전/다음 네비게이션(개수가 적어 목록으로 돌아가는 게 빠르다), 목차, 댓글.

**메타데이터**: `generateMetadata`로 슬러그별 title·description·OG 이미지(대표 이미지 재사용).

---

## 7. 구현 단계 + omc 실행 명령

**이 프로젝트는 omc 스킬로만 제작한다.** Phase마다 아래 명령을 순서대로 실행한다.

| Phase | 내용 | omc 명령 |
|---|---|---|
| — | 계획 검토 (완료) | `/oh-my-claudecode:plan --review .omc/plans/portfolio-gsap-plan.md` |
| **0** | 스캐폴딩 + 이미지 전략 확정 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 0 실행` |
| **1** | 정적 레이아웃 (애니메이션 0) | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 1 실행` |
| **1-R8** | 상세 라우트 + 목록 축소 (정적, 애니메이션 0) | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 1-R8 실행` |
| — | CLAUDE.md 갱신 | `/oh-my-claudecode:deepinit` |
| **2** | ScrollSmoother + matchMedia 골격 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 2 실행` |
| **3** | Preloader → Hero 진입 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 3 실행` → `/oh-my-claudecode:visual-verdict` |
| **4** | Project 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 4 실행` → `/oh-my-claudecode:visual-verdict` |
| **5** | Contact 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 5 실행` → `/oh-my-claudecode:visual-verdict` |
| **6** | 성능·메타데이터 마감 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 6 실행` |
| — | 품질 사이클 | `/oh-my-claudecode:ultraqa --build --lint` → `/oh-my-claudecode:verify` |
| — | 커밋·푸시 | `/commit-push` |

**쓰지 않는 스킬**: `/team`·`/autopilot` — Phase가 직렬 의존이고 `globals.css`·`lib/gsap.ts`가 단일 출처라 병렬 에이전트가 같은 파일에서 충돌한다.

**GateGuard 훅 정책**: **Phase 1은 `ECC_GATEGUARD=off` 세션에서 실행하고, Phase 2부터 다시 켠다.**
- Phase 1은 전부 **신규 파일 생성**이라 GateGuard가 묻는 질문(기존 importer·중복 파일·스키마)의 답이 전부 "없음"이다. 확인 비용만 남고 얻는 게 없다
- Phase 2부터는 `globals.css`·`lib/gsap.ts`를 반복 수정한다. 이 계획서가 경고한 **단일 출처 충돌**이 실제로 발생 가능한 구간이라 게이트를 되살린다

**Phase 공통 종료 조건**: `npm run lint && npm run build` 무경고 통과 + `docs/history.md`에 1항목 추가 + 단독 커밋.

### Phase 0 — 스캐폴딩
1. `npx create-next-app@16` — TS / Tailwind / App Router / `@/*` 별칭
2. `npm i gsap @gsap/react react-icons`
3. `globals.css` 토큰 이식 (§2.1 표대로, 제외 항목 준수)
4. `layout.tsx` — Syne + Outfit, `<html lang="ko">`, metadata
5. `lib/gsap.ts` — `"use client"` + 플러그인 등록 + EASE/DUR/STAGGER
6. **이미지 전략 확정**: `next/image` + `unoptimized`, `public/projects/*.webp`는 사전 최적화. 프리로더(Phase 3)가 이 결정에 의존하므로 여기서 못 박는다

**완료 판정**: 아래 스크립트 통과 + 빈 페이지가 검정 배경 + `#f0f0f0` 텍스트로 렌더
```bash
node -e "const s=require('fs').readFileSync('src/lib/gsap.ts','utf8');
['ScrollTrigger','ScrollSmoother','SplitText','ScrambleTextPlugin','DrawSVGPlugin','Flip','Observer','CustomEase']
.forEach(p=>{if(!s.includes(p))throw new Error(p+' 미등록')});console.log('OK')"
```

### Phase 1 — 정적 레이아웃 (애니메이션 0)

**§13.10이 요구하는 Phase 0 산출물 수정이 이 Phase에 포함된다.** 아래 7~12가 Phase 1의 전체 범위다.

7. **`globals.css` 보수** — ① 광원을 `#ambient` 독립 레이어로 이동(§5.3 P15) ② reduced 블록의 `#preloader` 재선언 삭제(§2.1) ③ §13.3 타입 스케일 + §13.5 간격 스케일 토큰 추가. 타입 스케일은 `@theme`(색의 `@theme inline`과 블록 분리)에 `--text-*` + `--text-*--line-height` / `--letter-spacing` / `--font-weight` 서브변수로 넣어 유틸 하나가 4속성을 다 붙이게 한다
8. **`layout.tsx` 보수** — IBM Plex Mono 추가(**가변폰트가 아니므로 `weight: ["400","500"]` 필수**), 한글 폴백 스택을 `@theme`의 `--font-sans`/`--font-mono`로 정의. 현재의 `font-[family-name:var(--font-outfit)]` 임의값 문법은 **폴백을 표현하지 못해 한글이 무통제 폴백된다** — 걷어낸다
9. `public/projects/placeholder.webp` 생성 — 16:9 자리표시자. 없으면 화면이 깨지고 Phase 3 프리로더가 잴 대상도 없다
10. `data/profile.ts`, `data/projects.ts` — `projects[0]`이 featured, 나머지는 컴팩트 행(§13.6). 개수와 무관하게 세로 스택 하나뿐이라 레이아웃 분기는 없다. **자리표시자는 2개**(§13.6 Phase 1 단서)
11. Hero / Projects / Contact 마크업 + Tailwind — JS 애니메이션 없이 최종 상태로. 일련번호 없음(§13.1)
12. `page.tsx` 조립 — **처음부터 최종 골격으로 짠다**:
    ```
    <div id="ambient" />                                    ← wrapper 바깥
    <div id="smooth-wrapper"><div id="smooth-content">
      <Hero /> <Projects />
    </div></div>
    <Contact />                                             ← wrapper 바깥 (§5.3)
    ```
    wrapper/content는 ScrollSmoother가 없어도 그냥 div라 정적 레이아웃에 영향이 0이다. 지금 짜두면 **Phase 2의 재구조화가 통째로 사라진다**(Phase 2는 `ScrollSmoother.create` 호출만 추가). `#contact`의 `fixed`는 isDesktop 분기 클래스 토글이므로 Phase 1 CSS 기본값은 `static`(§6.3) — 세 섹션이 그대로 세로로 흐른다

**완료 판정**
- JS 비활성 상태에서 3섹션 콘텐츠 전부 판독
- Lighthouse 접근성 100
- `grep -rnE "#[0-9a-fA-F]{3,6}|rgba?\(" src --include=*.tsx` → 0건 (섹션 id는 `hero`/`work`/`contact` — hex로 오탐되는 `#cafe` 류 id를 쓰지 않는다)
- `grep -rn "<svg" src --include=*.tsx` → **0건**. DrawSVG용 장식 라인은 Phase 4·5 소관이고 Phase 1의 아이콘은 전부 react-icons다
- **375px·1920px에서 가로 오버플로 0** (`document.documentElement.scrollWidth <= clientWidth`). §13.4가 "넘겨 자르지 않는다"를 요구하므로 정적 레이아웃 단계에서 판정한다
- 광원이 화면에 보인다 (§5.3 P15 수정 확인)

### Phase 1-R8 — 상세 라우트 + 목록 축소 (정적, 애니메이션 0)

R8은 Phase 1과 같은 성격(정적 레이아웃)이므로 Phase 2 착수 **전에** 끝낸다. 여기서 확정된 DOM 구조 위에 Phase 2의 ScrollSmoother와 Phase 4의 Flip이 얹힌다.

13. `data/projects.ts` 스키마 확장 — `period: { start, end }`(진행 중이면 `end` 생략), 상세용 필드(`overview`, `body: string[]`, `links`). 값은 자리표시자(§10-2)
14. `Projects.tsx` 축소 — featured / 컴팩트 2단 폐기, 균일한 세로 목록. 행 전체를 `<Link href={/projects/${slug}}>`로. 노출은 **기간·이름·대표 이미지만**(§13.6)
15. `app/projects/[slug]/page.tsx` — Server, `generateStaticParams` + `notFound()` + `generateMetadata`
16. `components/ProjectDetail.tsx` — §6.4 표의 영역 전부 정적 최종 상태로
17. 메인 `page.tsx`에서 `<Contact />`는 그대로. **상세 페이지에는 wrapper·프리로더를 두지 않는다**(§4)

**완료 판정**
- `npm run build` 출력에 `/projects/[slug]`가 **`●` (SSG) 또는 `○`로 프리렌더**되고 슬러그 수만큼 생성
- 없는 슬러그(`/projects/nope`) → 404
- 메인 목록 행에 기간·이름·이미지 **외의 텍스트가 없다**
- 행 클릭 → 상세 도달, 상세의 `← WORK` → `/#work` 도달 (JS 비활성에서도 동작 — 순수 `<Link>`)
- **메인 썸네일과 상세 히어로의 `src`가 문자열 일치** (Phase 4 Flip의 전제, §6.2)
- 375·1920 가로 오버플로 0, Lighthouse 접근성 100 (**두 라우트 모두**)
- `.tsx` 내 hex·rgba 0건, `<svg>` 0건

### Phase 2 — 스크롤 기반
10. `SmoothScroll.tsx` — `matchMedia` 3분기 골격 + **`isDesktop`에서만** `ScrollSmoother.create`(§5.1·§5.2 함정 6)
11. z-index 지도(§5.3) 적용 — 광원을 `z-20` 오버레이로, 커튼 div(`bg-bg`)를 섹션 묶음에, wrapper/content는 `pointer-events: none`
12. 리빌 푸터 **배치**(§6.3) — `isDesktop`에서 `#contact.is-fixed` + `#contact-spacer` 높이 동기화. 연출은 Phase 5

**완료 판정**
- 스크롤 1회 후 `#smooth-content`의 `transform`이 **300ms 이상 계속 변화**(실측 480ms에 걸쳐 `0 → -593px`)
- `isMobile`(375px)·`reduced` 분기에서 `#smooth-wrapper`의 computed `position`이 `relative`, `body`에 인라인 높이 없음 = 네이티브 스크롤 폴백
- 데스크톱 최하단에서 `#contact`가 뷰포트 안에 들어오고 **이메일 링크가 히트 테스트로 잡힌다**(커튼 안 목록 링크도 동시에 잡혀야 한다)
- 뷰포트 폭을 1440 ↔ 800으로 오갈 때 `is-fixed`·스페이서 높이·wrapper `position`이 **양방향으로 되돌아온다**(matchMedia revert)
- 콘솔 **에러 0**. 경고는 dev 전용 `next/image` LCP 안내 1건만 허용 — `priority` 지정은 Phase 6(§7-12) 소관이고 프로덕션 빌드에는 나오지 않는다

### Phase 3 — 진입 시퀀스: Preloader → Hero (§6.0 + §6.1)
프리로더와 Hero 등장은 **하나의 연결된 타임라인**이라 분리하면 이음매가 어긋난다.

**완료 판정**: `Slow 4G` + 캐시 비움에서 진행률이 에셋 로드에 연동(계단식이 정상, 등속이면 가짜). 이미지 경로를 깨뜨린 상태에서 8초 내 반드시 퇴장. Performance 트레이스에서 프리로더 퇴장 타임라인과 Hero 타임라인 실행 구간이 **겹침**(`handoffOverlap`). 퇴장 후 `ScrollTrigger.refresh()` 반영.

### Phase 4 — Project 시퀀스 + Flip 라우트 전환 (§6.2)
**완료 판정**
- 행 클릭 시 대표 이미지가 상세 히어로 자리로 **끊김 없이** 이어진다 — 클론 제거 시점에 이미지가 튀지 않음(같은 `src`이므로 재요청 0건, Network 탭으로 확인)
- 전환 중 스크롤 잠금(`paused(true)`) 동작
- reduced 분기에서는 Flip 없이 즉시 이동, 클론 DOM이 **생성되지 않음**
- 뒤로가기로 메인 복귀 시 잔여 클론 0개, ScrollSmoother 재기동 후 스크롤 정상

### Phase 5 — Contact 시퀀스 (§6.3)
**완료 판정**: reduced 분기에서 `#contact`의 computed `position`이 `static`.

### Phase 6 — 마감
12. 이미지 `width`/`height` 명시, Hero만 `priority`
13. metadata / OG 이미지 (**`sitemap.ts`는 만들지 않는다** — URL 1개짜리 단일 페이지에 사이트맵은 노이즈)
14. 성능 측정 (§9)

---

## 8. 리스크와 대응

| # | 리스크 | 영향 | 대응 |
|---|---|---|---|
| K1 | 색상 값 재타이핑 → R1 위반 | **치명** | resume에서 복사. §9 hex grep으로 판정 |
| K2 | 고정 요소 + ScrollSmoother 좌표 붕괴 | 높음 | 고정 요소는 wrapper 바깥 (§5.2) |
| K3 | Contact 네비가 클릭마다 조금씩만 이동 | 중간 | `ScrollTrigger.maxScroll(window)` |
| K4 | 수평 핀 트랙이 모바일에서 스크롤 충돌 | 높음 | `matchMedia` 세로 스택 (§6.2) |
| K5 | 터치에서 hover가 탭에 걸림 | 중간 | `(hover:hover) and (pointer:fine)` 게이트 |
| K6 | SplitText + 웹폰트 경합으로 줄바꿈 깨짐 | 중간 | `document.fonts.ready` 이후 split (프리로더 게이트가 겸함) |
| K7 | React 19 Strict Mode 이중 마운트 | 중간 | 전부 `useGSAP({ scope })` |
| K8 | 핀 중첩으로 스크롤 버벅임 | 중간 | 핀은 Hero·Projects 2곳만. transform/opacity만 애니메이트 |
| K9 | GSAP 번들 비대 | 낮음 | 플러그인 개별 import, 미사용 플러그인 등록 금지 |
| K10 | reduced에서 opacity 0 요소가 영영 안 보임 | 높음 | reduced 분기 `clearProps:"all"`. 초기 숨김은 CSS가 아니라 GSAP `from`으로 |
| K11 | 에셋 로드 실패로 프리로더 영구 정지 | **치명** | `Promise.allSettled` + `DUR.preloadTimeout` 강제 퇴장 |
| K12 | 프리로더가 LCP 지연 | 중간 | 카운터 자체를 LCP 요소로(대형 텍스트, 외부 에셋 0) |
| K13 | 잠금 해제 전 계산된 트리거 위치 오류 | 높음 | 해제 **후** `ScrollTrigger.refresh()` |
| K14 | SSR 첫 페인트에 Hero 플래시 | 중간 | `#preloader`를 서버 마크업에 포함, CSS로 초기 표시. `dynamic({ssr:false})` 금지 |
| K15 | 리사이즈·refresh 시 수평 트랙 `x` 미갱신 | 높음 | `invalidateOnRefresh: true` + 함수형 `x` (§6.2) |
| K16 | JS 예외·청크 실패로 프리로더 영구 잔존 → 검은 화면 | **치명** | CSS 전용 페일세이프. K11(에셋)과 별개 경로다 |

**K16 페일세이프**
```css
@media (scripting: none) { #preloader { display: none } }
#preloader { animation: preloader-failsafe 0s linear 10s forwards }
@keyframes preloader-failsafe { to { opacity:0; visibility:hidden; pointer-events:none } }
```
GSAP가 정상 퇴장시키면 인라인 스타일이 이기고, 10초 넘게 살아 있으면 CSS가 강제로 걷는다.

**reduced 블록과의 관계 — 재선언하지 않는다.** 페일세이프는 `duration 0s / delay 10s`이고 §2.1의 reduced 블록은 `animation-duration`만 덮어쓴다. **delay는 건드리지 않으므로 조기 발화가 일어나지 않는다** — 보호할 것이 없다. 오히려 `#preloader { animation-duration: 10s !important }`로 재선언하면 delay 10s + duration 10s가 되어 opacity가 10초에 걸쳐 보간되고, 검은 화면이 최대 20초까지 남는다. **치명 리스크의 최종 방어선을 스스로 무력화하는 수정이므로 넣지 않는다.**

---

## 9. 검증 절차

**빌드**: `npm run lint && npm run build` — 경고 0.

**컬러 (R1)**
- resume `globals.css:3-20`과 포트폴리오 대응 블록 diff → 차이 없음
- `grep -rnE "#[0-9a-fA-F]{3,6}|rgba?\(" src --include=*.tsx` → **0건**
- DevTools computed color = `rgb(241, 116, 0)`

**섹션 (R2)**: `page.tsx` 최상위 섹션 = 3개.

**GSAP (R3·R4)**
- `package.json` 애니메이션 의존성 = `gsap`, `@gsap/react` 뿐
- Phase 0 등록 검증 스크립트 통과 (8개 플러그인 전부)
- §6 표의 각 플러그인이 최소 1회 실사용 — **Flip 포함**(§6.2 레이아웃 전환)

**아이콘 (R5)**: `grep -rn "<svg" src --include=*.tsx`의 결과가 DrawSVG 장식 라인 파일에만 존재. 그 외 **0건**.

**프리로더 (R7)**
- `Slow 4G` 캐시 비움: 진행률이 에셋 로드 연동(계단식)
- `Fast 4G` 캐시 상태: `DUR.preloadMin` 이상 노출 후 퇴장
- 이미지 경로를 깨뜨린 상태: `DUR.preloadTimeout` 내 퇴장 + 카운터가 100까지 채워짐
- 표시 중 스크롤 불가, `#smooth-wrapper`에 `inert` 존재
- Tab 키로 프리로더 뒤 요소에 포커스 안 들어감
- reduced: 커튼 없이 즉시 제거, `role="status"` 낭독

**모션 3분기**
- 각 분기별로 §6 표의 **행 하나당 스크린샷 1장** + `/oh-my-claudecode:visual-verdict` 판정. 통과 = 표의 모든 행에 판정 존재
- **기기 매트릭스(§5.1) 전 행을 매 Phase마다 확인한다.** 최소 조합 4개 — 375(폰) / 768 coarse(태블릿 세로) / **1024 coarse(태블릿 가로)** / 1440 fine(데스크톱). 태블릿 가로는 `pointer: coarse` 에뮬레이션을 반드시 켠다 — 폭만 1024로 맞추면 데스크톱 분기가 잡혀 검증이 무의미해진다
- 각 폭에서 가로 오버플로 0 (`scrollWidth <= clientWidth`)
- 태블릿 가로(1024 coarse)에서 `#smooth-wrapper`의 computed `position`이 `relative` = 스무더 미기동
- reduced: `#contact` computed `position` = `static`, 전 콘텐츠 즉시 가시
- 1920→1280 리사이즈 후 트랙 끝 `right ≈ innerWidth` (±2px)

**성능** (프로덕션 빌드)
- LCP < 2.5s, CLS < 0.1, INP < 200ms
- 스크롤 FPS: **CPU 4x 슬로다운, Hero→Contact 1회 스크롤 6초 구간 평균 ≥ 55**
- JS: `next build` 출력의 `First Load JS shared by all` + `/` 라우트 합계 < 300KB
- Lighthouse 접근성·모범사례·SEO 100

---

## 10. 미결 사항

1. **커스텀 커서** — 레퍼런스 4곳 모두 사용하나 접근성·모바일 비용이 있다. Phase 4에서 판단. 도입 시 §4 트리와 §5.3 z-index에 추가.
2. **프로젝트 콘텐츠 값** — 제목·연도·역할·스택·설명·썸네일, Hero 문구. **2026-08-04 결정: 전부 자리표시자로 진행.** Phase 1은 `data/*.ts` 스키마와 골격을 확정하고 값만 자리표시자로 채운다. 실제 값 교체는 스키마가 고정되어 있으므로 레이아웃·애니메이션 재작업 없이 가능. 썸네일도 `public/projects/placeholder.webp` 단일 파일로 대체한다.

> 프리로더(R7 확정, §6.0), Flip(R4 필수, §6.2), 프로젝트 개수(1개 → 세로 스택 확정, §13.6)는 미결에서 제외됨.

---

## 11. 명시적으로 만들지 않는 것

- ~~라우팅 / 프로젝트 상세 페이지~~ — **2026-08-04 R8로 뒤집힘.** 상세는 `/projects/[slug]`로 만든다(§6.4)
- 프로젝트 간 이전/다음 네비게이션 — 개수가 적어 목록으로 돌아가는 편이 빠르다
- 다크·라이트 토글 (resume가 다크 전용)
- CMS·API·DB — 콘텐츠는 `data/*.ts` 정적
- 폼 백엔드 — Contact는 `mailto:` + 클립보드 복사
- `sitemap.ts` — ~~단일 페이지에 불필요~~ **R8로 URL이 `1 + 프로젝트 수`가 되었다. Phase 6에서 재판단한다** — 상세 페이지가 색인 대상이면 사이트맵이 노이즈가 아니게 된다
- `ScrollToPlugin` — 사용처 없음 (§5)
- 테스트 프레임워크 — 검증은 §9 수동 절차. 순수 연출 코드에 단위 테스트는 비용만 든다

---

## 12. 변경 이력

**2026-08-04 — R7 추가**: 프리로더를 미결에서 필수 요구사항으로 승격(§6.0 신설, Phase 3 재정의, K11~K14 추가).

**2026-08-04 — Critic 리뷰(REVISE) 반영**

| 지적 | 조치 |
|---|---|
| C1 Flip이 "선택"이라 R4 미충족 | §6.2에서 확정 항목으로 승격 — 새 UI 없이 `matchMedia` 레이아웃 전환에 `Flip.from` 적용 |
| C2 ScrambleText 미등록 / ScrollTo 미사용 | §5 등록 목록 교정, Phase 0에 등록 검증 스크립트 추가 |
| P1 `data-speed`가 핀 구간에서 무효 | 트랙 타임라인 내 역방향 `xPercent` 트윈으로 교체 |
| P2 `x` 목표값 고정 | `invalidateOnRefresh: true` + 함수형 `x` (K15) |
| P3 reduced에서 Contact fixed 잔존 | `isDesktop` 분기 클래스 토글로 한정 (§5.1·§6.3) |
| P4 프리로더 URL ≠ 렌더 URL | `next/image` + `unoptimized` 확정, 결정을 Phase 0으로 이동 |
| P5 JS 실패 시 검은 화면 | K16 CSS 페일세이프 + §2.1 이식 제외/재선언 규칙 |
| P6 클라이언트 경계 미정의 | §4 경계 표 추가 |
| P7 스택 컨텍스트 충돌 | §5.3 z-index 지도, 광원을 `#smooth-content::before`로 이동 |
| P8 §9 모호 기준 | 8개 항목을 이분법 판정으로 교체 |
| P9 진행률 자기모순 | 진행률/퇴장 조건 분리 (§6.0) |
| P10 시간 리터럴 누수 | `DUR`에 `preloadMin`/`preloadTimeout`/`handoffOverlap` 추가 |
| P11 스크롤 복원 | `scrollRestoration = "manual"` + `scrollTo(0)` |
| P12 프리로더 포커스 트랩 없음 | `inert` 속성 |
| P13 과잉 제거 | `sitemap.ts`·`ScrollToPlugin` 삭제, `Cursor.tsx` 트리에서 제외(11개), history.md를 Phase 종료 조건으로 이동 |
| P14 소소한 오류 | `get()?.paused(true)`, `overflow:hidden` 삭제, 카운터 `projects.length` 파생, `create-next-app@16` 고정, 광원은 CSS 변수 갱신 |
| 미결 1 (프로젝트 개수) | §6.2에 4개 기준 판정 규칙 명시, §10-2로 이관 |
| 미결 2 (Lenis vs ScrollSmoother) | §2.3에 의도된 차이로 기록 (R3이 하드 요구사항) |
| 미결 3 (`next.config.ts`) | P4 (a)안 채택으로 불필요 |

**2026-08-04 — 비주얼 디자인 스펙 추가**: §13 신설. Phase 1은 이 스펙을 따른다.

**2026-08-04 — Phase 2 실측이 뒤집은 §5.3 (P15-2)**

| 발견 | 조치 |
|---|---|
| 스무더를 켜니 wrapper가 `fixed`가 되면서 wrapper 바깥 `static` **Contact가 화면에서 사라졌다**(최하단에서도 `top: -2136px`) | §5.2 **함정 6** 신설. 리빌 푸터의 고정 배치·스페이서를 Phase 2로 당김(§6.3) |
| §5.3의 "투명 콘텐츠"와 "z-1 리빌 푸터"가 **양립 불가** — 투명하면 푸터가 본문 뒤로 내내 비친다 | **P15-2**: 광원을 `z-0` 언더레이 → `z-20` 오버레이로. 커튼은 섹션 묶음 div가 맡는다 |
| 커튼을 `#smooth-content`에 주면 스페이서 구간까지 덮어 푸터가 안 드러난다 | 커튼을 **콘텐츠 섹션을 감싼 div**로 한정 |
| 뷰포트를 덮은 `fixed` wrapper가 드러난 푸터의 **클릭을 가로챈다** | wrapper·content `pointer-events: none`, 커튼 div만 `auto` |
| 모바일에서 스무더는 `smoothTouch: 0`이라 이득 없이 `fixed` 부작용만 남는다 | ScrollSmoother를 **`isDesktop` 분기 전용**으로 한정(§5.1) |

**2026-08-04 — 태블릿 커버리지 (요구사항 추가)**

폭만으로 분기하던 §5.1이 **태블릿 가로(1024px 이상 터치)를 데스크톱으로 오분류**하고 있었다. 폰·태블릿·데스크톱을 모두 고려한다는 요구를 명시적 규칙으로 고정한다.

| 조치 | 내용 |
|---|---|
| `isDesktop`에 `(pointer: fine)` AND 추가 | 1024px 넘는 터치 기기가 스무더·커서·마그네틱을 받지 않는다 |
| `isMobile`을 **OR(콤마 목록)**로 재정의 | "좁은 화면 또는 거친 포인터" — 두 분기 사이 빈 구간 제거. `(A or B)` 괄호 문법은 구형 Safari에서 무시돼 분기 실종을 부르므로 쓰지 않는다 |
| §5.1 **기기 매트릭스** 표 신설 | 폰 세로·가로, 태블릿 세로·가로, 데스크톱, 좁게 연 창, reduced 7행 |
| §9 검증에 폭 4종 고정 | 375 / 768 coarse / **1024 coarse** / 1440 fine — **매 Phase마다** 확인 |

**2026-08-04 — Phase 1 착수 전 정합성 점검(sequential-thinking) 반영**

| # | 결함 | 조치 |
|---|---|---|
| P15 | **광원이 스크롤을 따라 흐른다** — `#smooth-content::before{position:fixed}`는 content의 `transform`이 containing block이 되어 화면 고정이 깨진다. §5.2 함정 1을 광원만 비껴갔던 것 | wrapper 바깥 `#ambient` 독립 레이어로 이동, `#smooth-content` 배경 제거 (§2.1·§5.3). 부수 효과로 Phase 1부터 광원이 보인다 |
| P16 | **K16 페일세이프 자기 훼손** — reduced 블록은 duration만 덮고 delay는 안 건드리므로 조기 발화가 없다. 그런데 보호 명목의 `#preloader{animation-duration:10s}` 재선언이 delay 10s+duration 10s를 만들어 검은 화면을 20초까지 늘린다 | 재선언 삭제 (§2.1·§8 K16) |
| P17 | Hero 헤드라인 크기가 §6.1(`9rem`)과 §13.3(`15rem`) 두 곳에 서로 다르게 존재 | §13.3을 단일 출처로. §6은 모션만 정의 (§6.1) |
| P18 | §6.0이 존재하지 않는 "Hero 이미지"를 프리로더 대상으로 잡는다 | Hero는 타이포 전용으로 확정, 대상은 썸네일뿐. `profile.ts`에 이미지 필드 없음 (§6.0·§6.1) |
| P19 | n=1인데 Phase 1이 컴팩트 행을 만들라 한다 → 검증 불가능한 죽은 코드 | 자리표시자 2개로 진행, 실제 값 확정 시 1개로 축소 (§13.6) |
| P20 | §13.10의 Phase 1 요구사항 3건이 §7 작업 목록에 없어 범위가 3분의 1 누락 | §7 Phase 1을 7~12로 재작성 |
| P21 | `font-[family-name:var(--font-outfit)]` 임의값 문법은 폴백을 표현하지 못해 **한글이 무통제 폴백**된다. IBM Plex Mono는 가변폰트가 아니라 `weight` 명시 없이는 빌드가 깨진다 | `@theme`의 `--font-sans`/`--font-mono`로 스택 정의, `weight:["400","500"]` 명시 (§7-8) |
| P22 | Phase 2에서 Contact를 wrapper 밖으로 옮기는 재구조화가 예정돼 있는데 Phase 1이 그걸 모른다 | Phase 1이 처음부터 최종 골격으로 조립 — Phase 2는 `create` 호출만 (§7-12) |
| P23 | `placeholder.webp` 생성 주체가 어디에도 없다 | Phase 1 작업 9로 명시 |
| P24 | §13.4 문자열별 재단 튜닝이 자리표시자 카피에 대해 수행되면 카피 확정 시 전량 폐기 | Phase 1은 토큰 기본 clamp만, 재단은 카피 확정 후 1회 (§13.4) |
| P25 | 가로 오버플로 판정이 "모션 3분기"에 있어 정적 단계에서 검사되지 않는다. `<svg>` 0건 판정도 Phase 1 기준이 없다 | 둘 다 Phase 1 완료 판정에 추가 (§7) |

**2026-08-04 — 프로젝트 1개 확정 → 수평 트랙 폐기**
- §6.2: 핀+수평 트랙을 **세로 스택**으로 교체. 레퍼런스(k3studios)도 세로 갤러리이고, 1개에서 N개까지 레이아웃 변경 없이 확장된다
- **소멸한 리스크: K4 · K8 · K15 · P1 · P2** — 전부 수평 핀 트랙에서만 발생하던 것들
- Flip은 `matchMedia` 레이아웃 전환 대신 **featured 카드 → 케이스 스터디 패널 전개**로 이동. 프로젝트가 하나뿐이라 깊이가 필요하다
- §13.6: featured + 컴팩트 행 2단 구성. `projects[0]`이 featured
- §10 미결 2(프로젝트 개수) 해소

---

**2026-08-04 — R8 추가: 프로젝트 상세 페이지 (설계 누락 보완)**

메인에서 프로젝트를 클릭하면 **상세 페이지**로 가고, 메인 목록은 **기간·이름·대표 이미지만** 노출한다.

| 영향 | 조치 |
|---|---|
| §11이 "라우팅/상세 페이지 없음"으로 닫아둠 | 해당 제외 항목 철회. `/projects/[slug]` 신설(§6.4) |
| **§6.2의 Flip이 R4의 유일한 사용처였는데 케이스 스터디 패널이 사라짐** | Flip을 **목록→상세 라우트 전환**으로 이동. 클론을 매개로 두 페이지를 잇는다(§6.2). 라우트 전환은 원본 DOM을 없애므로 `getState`→`from` 직결이 불가능하다 |
| §13.6 featured/컴팩트 2단 구성이 근거를 잃음 | **균일한 세로 목록**으로 전면 개정. 옛 규격은 접어두고 상세 구성의 출발점으로만 참조 |
| 연도 → 기간 | 스키마를 `period: { start, end }`로. 진행 중이면 `end` 생략 → `2025.03 – 현재` |
| ScrollSmoother가 라우트 전환과 충돌 | §5.2 함정 5 신설. **메인 `page.tsx`에서만 기동**하고 `layout.tsx`에 올리지 않는다 |
| 프리로더 발화 범위 | 메인 진입 시에만. 상세는 진행률 대상과 무관하다(§4) |
| `sitemap.ts` 없음 결정 | URL이 `1 + 프로젝트 수`가 되어 Phase 6에서 재판단 |
| R2("섹션 3개만") | 메인 페이지 기준임을 명시. 상세는 섹션이 아니라 라우트 |
| Phase 배치 | **Phase 1-R8** 신설 — 정적 성격이라 Phase 2 **전에** 끝낸다. Flip 전환은 Phase 4 |

---

## 13. 비주얼 디자인 스펙

> **이것은 정적 디자인 규격이다.** 모션은 §6이 담당하며 여기서 다루지 않는다.
> 레퍼런스: k3studios.ae — 극단적 타이포 크기 대비, 대문자 헤드라인, 넓은 여백, 미니멀 카드.

### 13.1 디자인 논지

레퍼런스는 **에이전시**다. 이 사이트는 **코드를 쓰는 한 사람**이다. 같은 시각적 대담함을 쓰되 목소리는 다르다 — 에이전시는 규모를 과시하고(프로젝트 번호 01~07, 통계 카운터), 개인은 **사실을 보여준다**(언제, 무엇을, 어떤 스택으로).

레퍼런스에서 **가져오는 것**: 극단적 크기 대비, 대문자 디스플레이, 넓은 여백, 카드 없는 미니멀 구성, accent의 절제된 사용.
**버리는 것**: 프로젝트 일련번호(01/02/03), 통계 카운터, `✦` 장식 구분자. 포트폴리오의 프로젝트는 **순서가 아니다** — 번호는 정보를 담지 않는 장식이고, 이런 사이트에서 가장 흔한 기본값이다.

### 13.2 서체 — 3역할

| 역할 | 서체 | 이유 |
|---|---|---|
| 디스플레이 | **Syne** 700/800 | 확정. 넓고 개성 있는 그로테스크 — 대문자 대형에서 건축적으로 읽힌다 |
| 본문 | **Outfit** 400/500 | 확정. 기하학적 산세리프, Syne의 개성을 받쳐주는 중립 |
| 데이터 | **IBM Plex Mono** 400/500 | **신규**. 라벨·연도·스택·카운터 전용 |

**Plex Mono를 넣는 이유**: 이 사이트의 작은 텍스트는 전부 데이터다(연도, 역할, 기술 스택, 위치 카운터). 모노는 숫자 정렬을 흉내내지 않고 실제로 맞추며, 무엇보다 **에이전시가 아니라 개발자의 목소리**를 만든다. Syne의 화려함과 대비되는 조용한 기술 레지스터. 이 세 번째 서체가 레퍼런스와 이 사이트를 가르는 지점이다.

**한글 폰트 — 계획서가 놓쳤던 것**
Syne와 Outfit은 **라틴 전용이라 한글 글리프가 없다.** 지금 상태로 한글을 쓰면 시스템 폰트로 무통제 폴백된다. 대응:

```css
--font-body: var(--font-outfit), "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
```

- **디스플레이 티어는 영문 대문자 전용** — Syne에 한글이 없고, 대문자 개념도 한글엔 없다
- **한글은 본문·설명 티어에만** — 시스템 한글 폰트(macOS Apple SD Gothic Neo / Windows Malgun Gothic)는 품질이 충분하고 0바이트다
- Pretendard 자체 호스팅은 크로스 플랫폼 일관성이 필요해지면 그때. 지금은 불필요한 무게

### 13.3 타입 스케일

**원칙: 한 화면에 디스플레이 티어는 하나만.** 극단적 대비는 큰 글자를 여러 개 두면 사라진다. 큰 것 하나, 나머지는 전부 조용히.

| 토큰 | 서체 | 크기 | 행간 | 자간 | 케이스 | 용도 |
|---|---|---|---|---|---|---|
| `display-hero` | Syne 800 | `clamp(3.5rem, 13vw, 15rem)` | 0.85 | -0.03em | UPPER | Hero 스테이트먼트 |
| `display-section` | Syne 700 | `clamp(2.5rem, 7vw, 7rem)` | 0.9 | -0.025em | UPPER | 섹션 헤더, Contact 이메일 |
| `display-item` | Syne 700 | `clamp(1.75rem, 3.2vw, 3rem)` | 1.0 | -0.015em | UPPER | 프로젝트 제목 |
| `lead` | Outfit 400 | `clamp(1.0625rem, 1.4vw, 1.375rem)` | 1.55 | 0 | 그대로 | Hero 서브, 프로젝트 설명 |
| `body` | Outfit 400 | `1rem` | 1.65 | 0 | 그대로 | 일반 본문 |
| `meta` | Plex Mono 500 | `0.75rem` | 1.4 | +0.12em | UPPER | 섹션 라벨, 연도·역할·스택 |
| `micro` | Plex Mono 400 | `0.6875rem` | 1.4 | +0.14em | UPPER | 태그, 위치 카운터 |

Hero 187px(1440px 뷰포트) 대 body 16px = **11.7:1**. 이 간극이 레퍼런스의 인상을 만드는 것이고, 중간 크기를 채워 넣으면 즉시 평범해진다.

### 13.4 시그니처 — 폭에 맞춰 재단된 타입

**디스플레이 한 줄은 좌우 거터 사이를 정확히 가득 채운다.** 임의 크기로 떠 있지 않고, 컨테이너에 맞춰 재단된다.

- 문자열 길이가 고정이므로 문자열별로 `clamp()` 값을 튜닝한다 (JS 측정 불필요)
- 결과: 섹션 헤더가 **타입의 수평 띠**가 되고, 주변 여백이 우연이 아니라 의도로 읽힌다
- 뷰포트 밖으로 넘겨 자르지 않는다 — 가로 오버플로 0 규칙(§9)을 지키고, 잘린 단어는 정보를 잃는다

이것이 이 사이트가 기억될 하나의 장치다. 나머지는 전부 조용해야 한다.

**Phase 1에서는 재단 튜닝을 하지 않는다.** §10-2가 모든 카피를 자리표시자로 결정했고, 문자열별 `clamp()` 튜닝은 문자열이 바뀌면 통째로 무효다. Phase 1은 §13.3의 **토큰 기본 clamp만** 적용하고, 재단은 실제 카피 확정 시점에 한 번만 한다. 자리표시자 문자열은 실제 카피의 예상 길이에 맞춰 잡아 재튜닝 폭을 줄인다.

### 13.5 그리드·여백

**컨테이너 없음.** resume의 `max-w-5xl` 단일 축은 이식하지 않는다 — 포트폴리오는 풀블리드다.

| 항목 | 값 |
|---|---|
| 페이지 거터 | `clamp(1.25rem, 5vw, 6rem)` — 콘텐츠 폭 = `100% - 2×거터` |
| 최대 폭 | **없음**. 거터가 유일한 측정 기준 |
| 섹션 상하 패딩 | `clamp(6rem, 14vh, 12rem)` |
| 간격 스케일 | 8 / 16 / 24 / 40 / 64 / 96 / 160 (px). 이 값 외 사용 금지 |
| 정렬 축 | **좌측 정렬 단일 축**. 중앙 정렬은 Hero 스테이트먼트 한 곳도 쓰지 않는다 |
| 텍스트 최대 폭 | `lead` 52ch / `body` 62ch |

**radius: 전부 0.** 유일한 예외는 태그(`rounded-[5px]`, §2.2). 카드 배경도, 보더 박스도, 그림자도 없다 — 구획은 **헤어라인과 여백만으로** 한다.

### 13.6 프로젝트 구성 — 균일한 세로 목록 (R8로 전면 개정)

> **2026-08-04 R8**: 메인 목록이 **기간·이름·대표 이미지만** 노출하게 되면서 featured / 컴팩트 2단 구성은 근거를 잃었다(표시 항목이 같으면 크기 차이만 남는다). **균일한 세로 목록 하나**로 간다. 아래 옛 규격은 상세 페이지(§6.4) 쪽으로 옮겨 갔다.

**메인 목록 행 규격**

```
──────────────────────────────────────────── 헤어라인 border-border
┌──────────────────────────────────────────┐
│      16:9 대표 이미지 — 콘텐츠 전폭        │  opacity 0.85 → hover 1
└──────────────────────────────────────────┘
2025.03 – 2025.06                            meta / muted / Plex Mono
PROJECT TITLE                                display-item / 영문 대문자
```

| 요소 | 규격 |
|---|---|
| 이미지 | 16:9, `radius 0`, `object-cover`, 기본 `opacity 0.85` |
| 기간 | `시작 – 종료`. 진행 중이면 종료를 비우고 `2025.03 – 현재`. `meta` 티어 |
| 제목 | `display-item`, 영문 대문자 |
| 그 외 | **없다.** 역할·스택·설명·태그·일련번호 전부 상세로 |
| 행 전체 | `<Link>` — 행 어디를 눌러도 상세로 간다. hover 시 이미지 `opacity 1`, 제목 `text-accent` |

**개수와 무관하다.** 1개면 행 하나, 20개면 행 20개. 레이아웃 분기 없음. n=1에서 위치 카운터(`01 / 01`)를 렌더하지 않는 규칙(§6.2)만 유지한다.

**n=1에서 여전히 금지하는 것**: 여백을 메우려는 통계·카운터, `COMING SOON` 자리표시자 카드. 빈 공간은 채우는 게 아니라 **하나를 크게 다루는 것**으로 해결하고, 이제 그 "깊이"는 상세 페이지가 담당한다.

**섹션 라벨은 `WORK`** — `SELECTED WORK`는 "여럿 중 골랐다"는 뜻이라 n=1에서 거짓이 된다.

<details>
<summary>옛 규격 (R8 이전 — featured / 컴팩트 2단). 상세 페이지 구성의 출발점으로만 참조한다</summary>

### 13.6-old 프로젝트 구성 — 1개에서 N개로

**현재 프로젝트는 1개.** 늘어날 것을 전제로 설계하되, 지금 없는 것을 위한 구조는 만들지 않는다.

**규칙: 배열 첫 항목은 featured, 나머지는 컴팩트 행.** 플래그 필드 없이 `projects[0]`으로 판정한다.

| n | 구성 | 비고 |
|---|---|---|
| 1 | featured 하나 | 케이스 스터디 전개(Flip)로 **깊이가 개수를 대신한다** |
| 2–3 | featured + 컴팩트 행 | |
| 4+ | 동일. 행만 늘어난다 | 수평 트랙 없음, 레이아웃 변경 없음 |

**섹션 라벨은 `WORK`.** `SELECTED WORK`는 "여럿 중 골랐다"는 뜻이라 n=1에서 거짓말이 된다. `WORK`는 어느 개수에서도 정직하다.

**n=1에서 금지하는 것**
- 여백을 메우려는 통계·카운터 — 레퍼런스의 "0 Projects / 0 Skilled Team"은 에이전시 문법이고, 개인 포트폴리오에서는 빈약함을 강조할 뿐이다
- `COMING SOON` 자리표시자 카드
- 위치 카운터 `01 / 01` 렌더

빈 공간은 채우는 게 아니라 **하나를 크게 다루는 것**으로 해결한다.

**Phase 1 단서 — 자리표시자는 2개로 넣는다.** 실제 프로젝트는 1개지만 §10-2가 콘텐츠 전량을 자리표시자로 결정했다. 1개만 넣으면 컴팩트 행 렌더 경로와 위치 카운터(Phase 4)가 **한 번도 실행되지 않는 죽은 코드**가 되어 눈으로 검증할 수 없다. 자리표시자 2개면 featured·컴팩트 두 레이아웃이 실물로 검증되고, 실제 값 확정 시 배열을 1개로 줄이는 것만으로 위의 n=1 규칙이 코드 변경 없이 적용된다.

위의 "`COMING SOON` 자리표시자 카드 금지"는 **배포 화면** 규칙이다. 자리표시자 문구에 그런 문자열을 쓰지 않으면 충돌하지 않는다.

#### Featured

```
┌──────────────────────────────────────────┐
│                                          │
│       16:9 이미지 — 콘텐츠 전폭            │  opacity 0.85
│                                          │
└──────────────────────────────────────────┘
──────────────────────────────────────────── 헤어라인
2025 · SOLO · NEXT.JS · GSAP                 meta / muted
PROJECT TITLE                                display-item
무엇을 만들었고 무엇이 어려웠는지.             lead / muted / 52ch
[NEXT.JS] [GSAP] [TYPESCRIPT]                micro 태그
케이스 스터디 →                               meta / hover 시 accent
```

#### 컴팩트 행 (2번째 이후)

```
──────────────────────────────────────────── 헤어라인
┌────────┐  2024 · SOLO                     meta / muted
│  16:9  │  PROJECT TITLE                   display-item
│ 썸네일  │  한 줄 설명.                      body / muted
└────────┘
   200px      좌측 정렬 단일 축 유지
```

#### 공통 규격

```
┌────────────────────────────────┐
│                                │
│      16:9 이미지 (radius 0)     │   opacity 0.85 (기본)
│                                │
└────────────────────────────────┘
──────────────────────────────────   헤어라인 border-border
2025 · SOLO · NEXT.JS · GSAP         meta / muted / 대문자
PROJECT TITLE                        display-item / text
한 줄 설명. 무엇을 만들었고            lead / muted / max 52ch
무엇이 어려웠는지.
                          자세히 →    meta / hover 시 accent
```

| 요소 | 규격 |
|---|---|
| 이미지 | 16:9, `radius 0`, `object-cover`, 기본 `opacity 0.85` |
| 메타 | `연도 · 역할 · 스택` — `·`로 이은 플레인 라벨 (resume 패턴 재사용) |
| 제목 | `display-item`, 영문 대문자 |
| 설명 | `lead`, 한글 가능, muted, 최대 52ch |
| 일련번호 | **없음** (§13.1) |
| 카드 폭 | 수평 트랙 시 `clamp(320px, 42vw, 720px)` / 세로 스택 시 콘텐츠 전폭 |

</details>

### 13.7 상태 디자인

| 상태 | 시각 규격 |
|---|---|
| 기본 | 이미지 `opacity 0.85`, 메타 `text-muted`, 링크 `text-text` (밑줄 없음) |
| hover | 이미지 `opacity 1`, 메타 `text-text`, 링크 `text-accent` + accent 밑줄 |
| focus-visible | `outline: 1px solid var(--color-accent); outline-offset: 4px`. **제거 금지** |
| press | `opacity 0.7`. transform 없음 |
| 비활성 포인터 | `(hover: hover) and (pointer: fine)` 밖에서는 hover 상태를 적용하지 않는다 |

hover에 **확대(scale)를 쓰지 않는 이유**: 이미지가 곧 콘텐츠인 포트폴리오에서 확대는 콘텐츠를 잘라낸다. 어두운 배경에서는 밝기 변화가 더 정확하게 "지금 이것"을 가리킨다. (§6.2의 scale 1.03은 수평 트랙 카드 한정 모션 사양이며, 정적 상태 규격은 여기가 우선한다.)

### 13.8 Accent 예산

**한 화면에 accent 요소 최대 3개.** 초과하면 강조가 강조가 아니게 된다.

| 허용 용도 | 형태 |
|---|---|
| 강조 단어 | `.text-gradient-accent` — Hero 헤드라인 **1개 단어만** |
| 인터랙티브 상태 | hover 텍스트 색, focus 아웃라인, 밑줄 |
| 데이터 표식 | 태그(`border-accent/25` + `bg-accent/[0.07]`), 위치 카운터, 진행 라인 |

**금지**: accent 대면적 배경, accent 버튼 채움, 본문 텍스트 accent, 한 섹션에 그라디언트 텍스트 2개 이상.

### 13.9 카피 방향

디스플레이는 영문 대문자, 설명은 한글. 최종 문구는 실제 프로젝트가 정해져야 확정되지만 방향은 다음과 같다.

- **Hero 스테이트먼트**: 무엇을 만드는 사람인지 **구체적으로**. "웹사이트를 만듭니다" 류의 범용 문장이나 격언은 쓰지 않는다. 한 단어만 accent 그라디언트
- **섹션 라벨**: `meta` 티어, `SELECTED WORK` / `GET IN TOUCH` 같은 기능적 라벨. 번호 없음
- **프로젝트 설명**: 무엇을 만들었고 **무엇이 어려웠는지**. 기능 나열이 아니라 판단을 쓴다
- **Contact**: 이메일 자체가 디스플레이 타입. "함께 일해요" 류의 권유 문구는 두지 않는다 — 이메일이 곧 초대다

### 13.10 Phase 1에 미치는 변경

1. `layout.tsx`에 **IBM Plex Mono 추가**, 한글 폴백 스택 명시 (Phase 0 산출물 수정)
2. `globals.css`에 타입 스케일·간격 스케일 토큰 추가
3. 프로젝트 카드에서 일련번호 제거 — §6.2의 위치 카운터(`01 / NN`)는 **스크롤 위치 표시**이므로 유지 (장식이 아니라 정보)
