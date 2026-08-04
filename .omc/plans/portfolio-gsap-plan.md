# 포트폴리오 개발 계획 — resume 컬러 통일 + GSAP 스크롤 시퀀스

**상태**: pending approval (Critic REVISE 지적사항 반영 완료 — §12 변경 이력)
**작성일**: 2026-08-04
**대상**: `/Users/jongyeon/projects/personal/portfolio` (그린필드, `origin` = `github.com/kjjyyy01/portfolio`)
**컬러 원본**: `/Users/jongyeon/projects/personal/resume/src/app/globals.css:3-20`

---

## 1. 요구사항 요약

| # | 요구사항 | 판정 기준 |
|---|---|---|
| R1 | resume와 포인트/메인 컬러 완전 통일 (**최우선**) | `:root` 토큰 6종이 resume와 문자열 일치 |
| R2 | 섹션은 Hero / Project / Contact 3개만 | `page.tsx`에 3개 섹션 컴포넌트만 조립 |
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
| `27-39` | reduced-motion `animation-duration: .01ms !important` | 복사하되 `#preloader`에 `animation-duration: var(--preloader-timeout) !important` 재선언 (ID 선택자가 `*`를 이김, K16 페일세이프 보호) |
| `41-44` | `body` 배경·텍스트 | 복사 |
| `47-57` | 앰비언트 광원 | 복사하되 **`body::before` → `#smooth-content::before`로 이동** (P7 / §5.3) |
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
    page.tsx          Server — 3섹션 조립
    globals.css       resume 토큰 이식 (§2.1)
  components/
    Preloader.tsx     "use client" — 진입 프리로더 (R7)
    Hero.tsx          "use client"
    Projects.tsx      "use client"
    Contact.tsx       "use client"
    SmoothScroll.tsx  "use client" — ScrollSmoother 기동
  data/
    profile.ts        경계 없음 — 직렬화 가능한 순수 객체
    projects.ts       경계 없음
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

파일 11개. 커스텀 커서는 §10 미결이므로 트리에 포함하지 않는다.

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
  isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  isMobile:  "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduced:   "(prefers-reduced-motion: reduce)",
}, (ctx) => { /* 분기별 타임라인 */ });
```

- **reduced**: pin·scrub·수평 스크롤 미적용, 요소는 최종 상태로 즉시 표시. **레이아웃 성격의 `position: fixed`도 해제한다**(§6.3 Contact) — `clearProps`는 GSAP가 설정한 인라인 스타일만 되돌리므로 CSS의 fixed는 클래스 토글로 직접 꺼야 한다.
- **isMobile**: 수평 핀 → 세로 스택. 커서·마그네틱·패럴랙스 비활성.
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

### 5.3 z-index 지도

| 레이어 | z-index | 위치 |
|---|---|---|
| `#preloader` | 50 | wrapper 바깥 |
| `#cursor` (도입 시) | 40 | wrapper 바깥 |
| `#smooth-wrapper` | 10 | `#smooth-content`에 `background: var(--color-bg)` 필수 |
| 앰비언트 광원 | 0 | **`#smooth-content::before`** — `body::before`에 두면 불투명 본문에 완전히 가려진다 |
| `#contact` (fixed) | 1 | wrapper 바깥, **isDesktop 분기에서만** |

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
- 대상 이미지는 Hero 이미지 + `data/projects.ts` 썸네일. **프리로더가 로드하는 URL과 실제 렌더 URL이 같아야 한다** — 그래서 `next/image`는 `unoptimized`로 쓰고 webp는 사전 최적화한다(§7 Phase 0에서 확정). `/_next/image?url=...` 경유 시 이미지를 두 번 받고 진행률이 화면과 무관해진다.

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

풀뷰포트. 대형 스테이트먼트 헤드라인(Syne, `clamp(3rem, 9vw, 9rem)`) + 역할 라벨 + 스크롤 힌트.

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

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
| 수평 스크롤 | **ScrollTrigger** `pin` + `scrub:1` | **`invalidateOnRefresh: true` 필수** + `x`를 함수형으로. 고정 숫자로 두면 프리로더 퇴장 시 `refresh()`에서 `end`만 갱신되고 `x`는 옛 값이라 마지막 카드가 잘린다 |
| 카드 진입 | 트랙 타임라인 stagger | `scale 0.92→1`, `opacity 0.4→1` |
| 이미지 패럴랙스 | **트랙 타임라인 내 역방향 x 트윈** | `tl.to(img, { xPercent: 12, ease:"none" }, 0)`. **`data-speed`는 쓰지 않는다** — ScrollSmoother effects는 핀 활성 중 조기 반환하므로 핀 구간에서 효과가 0이고, 해당 요소의 transform을 소유해 다른 트윈과 싸운다. `data-speed`는 핀 없는 Hero·Contact 배경에만 |
| 인덱스 카운터 | `onUpdate` + `gsap.utils.snap` | `01 / NN`, `NN`은 `projects.length`에서 파생. mono `tabular-nums` |
| 진행 게이지 | **DrawSVG** | 하단 accent 라인, scrub 연동 |
| 호버 확대 | `gsap.quickTo` + `(hover:hover) and (pointer:fine)` 게이트 | scale 1.03, `DUR.quick`. 터치는 탭에 mouseenter가 발화하므로 게이트 필수 |
| **레이아웃 전환** | **Flip** (확정) | `matchMedia` 분기 전환 시 `Flip.from(Flip.getState(cards))` — 세로 스택 ↔ 수평 트랙이 점프하지 않고 이어진다. **새 UI를 만들지 않고 R4의 Flip 요건을 충족** |

```ts
gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: "none",
  scrollTrigger: {
    pin: true, scrub: 1, invalidateOnRefresh: true,
    end: () => "+=" + track.scrollWidth,
  },
});
```

**적용 조건**: 프로젝트 **4개 이상일 때만** 수평 트랙을 쓴다. 3개 이하면 데스크톱도 세로 스택으로 통일한다 — 카드 3장에 핀+수평은 스크롤 예산만 먹고 K4·K8·K15가 통째로 따라온다. 개수는 Phase 1의 `data/projects.ts` 확정 시점에 판정한다.

모바일은 항상 세로 스택 + 카드별 개별 ScrollTrigger.

### 6.3 Contact

**분기 전제**: `#contact`의 `position: fixed`는 **`isDesktop` 분기에서 클래스 토글로만** 부여한다. CSS 기본값은 `static`. `isMobile`·`reduced`에서는 문서 흐름에 그대로 두고 스페이서를 제거한다 — fixed가 남으면 reduced에서 Contact가 본문을 덮은 채 고정된다.

| 연출 | GSAP 기능 | 사양 |
|---|---|---|
| 리빌 푸터 | ScrollTrigger `scrub` | wrapper 바깥 fixed로 깔고 본문이 걷히며 드러남. 스페이서로 스크롤 거리 확보 |
| 드리프트 | `scrub` transform | `y: 64 → 0`. 고정 요소가 완전히 정지해 보이면 "멈춘 것"으로 읽힌다 |
| 대형 이메일 | **SplitText** words + mask | `y:100%→0`, `STAGGER.line` |
| 밑줄 | **DrawSVG** | hover 시 accent 밑줄, `DUR.quick` |
| 마그네틱 버튼 | `gsap.quickTo` + **Observer** | 반경 내 최대 12px 추종, 이탈 시 `settle` 복귀. `(pointer:fine)` 전용 |
| 소셜 링크 | **react-icons** (`fa6`/`si`) | resume `Footer.tsx:6-11`의 label→`IconType` 매핑 패턴 재사용 |
| 복사 피드백 | 코어 tween | 클립보드 복사 + "COPIED" 배지 `DUR.quick` |

---

## 7. 구현 단계 + omc 실행 명령

**이 프로젝트는 omc 스킬로만 제작한다.** Phase마다 아래 명령을 순서대로 실행한다.

| Phase | 내용 | omc 명령 |
|---|---|---|
| — | 계획 검토 (완료) | `/oh-my-claudecode:plan --review .omc/plans/portfolio-gsap-plan.md` |
| **0** | 스캐폴딩 + 이미지 전략 확정 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 0 실행` |
| **1** | 정적 레이아웃 (애니메이션 0) | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 1 실행` |
| — | CLAUDE.md 갱신 | `/oh-my-claudecode:deepinit` |
| **2** | ScrollSmoother + matchMedia 골격 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 2 실행` |
| **3** | Preloader → Hero 진입 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 3 실행` → `/oh-my-claudecode:visual-verdict` |
| **4** | Project 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 4 실행` → `/oh-my-claudecode:visual-verdict` |
| **5** | Contact 시퀀스 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 5 실행` → `/oh-my-claudecode:visual-verdict` |
| **6** | 성능·메타데이터 마감 | `/oh-my-claudecode:ralph .omc/plans/portfolio-gsap-plan.md Phase 6 실행` |
| — | 품질 사이클 | `/oh-my-claudecode:ultraqa --build --lint` → `/oh-my-claudecode:verify` |
| — | 커밋·푸시 | `/commit-push` |

**쓰지 않는 스킬**: `/team`·`/autopilot` — Phase가 직렬 의존이고 `globals.css`·`lib/gsap.ts`가 단일 출처라 병렬 에이전트가 같은 파일에서 충돌한다.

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
7. `data/profile.ts`, `data/projects.ts` — **프로젝트 개수 확정**(§6.2 수평/세로 판정)
8. Hero / Projects / Contact 마크업 + Tailwind — JS 애니메이션 없이 최종 상태로
9. `page.tsx` 조립

**완료 판정**: JS 비활성 상태에서 3섹션 콘텐츠 전부 판독. Lighthouse 접근성 100. `grep -rnE "#[0-9a-fA-F]{3,6}|rgba?\(" src --include=*.tsx` → 0건.

### Phase 2 — 스크롤 기반
10. `SmoothScroll.tsx` + wrapper/content 구조 + z-index 지도(§5.3) 적용
11. `matchMedia` 3분기 골격

**완료 판정**: `ScrollSmoother.get()?.smooth()` → `1`. wheel 1회 후 `#smooth-content`의 `transform`이 300ms 이상 계속 변화. reduced에서 네이티브 스크롤 폴백. 콘솔 경고 0.

### Phase 3 — 진입 시퀀스: Preloader → Hero (§6.0 + §6.1)
프리로더와 Hero 등장은 **하나의 연결된 타임라인**이라 분리하면 이음매가 어긋난다.

**완료 판정**: `Slow 4G` + 캐시 비움에서 진행률이 에셋 로드에 연동(계단식이 정상, 등속이면 가짜). 이미지 경로를 깨뜨린 상태에서 8초 내 반드시 퇴장. Performance 트레이스에서 프리로더 퇴장 타임라인과 Hero 타임라인 실행 구간이 **겹침**(`handoffOverlap`). 퇴장 후 `ScrollTrigger.refresh()` 반영.

### Phase 4 — Project 시퀀스 (§6.2)
**완료 판정**: 1920→1280 리사이즈 후 트랙 끝에서 `track.getBoundingClientRect().right ≈ window.innerWidth` (±2px). 분기 전환 시 Flip 전환이 점프 없이 이어짐.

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
GSAP가 정상 퇴장시키면 인라인 스타일이 이기고, 10초 넘게 살아 있으면 CSS가 강제로 걷는다. §2.1의 reduced 블록(`animation-duration: .01ms !important`)이 이걸 즉시 발화시키므로 `#preloader`에 재선언해 보호한다(ID 선택자가 `*`를 이긴다).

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
- 모바일 375px: 가로 오버플로 0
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
2. **프로젝트 개수** — Phase 1에서 확정. 4개 이상이면 수평 트랙, 3개 이하면 세로 통일(§6.2).

> 프리로더(R7 확정, §6.0)와 Flip(R4 필수, §6.2)은 미결에서 제외됨.

---

## 11. 명시적으로 만들지 않는 것

- 라우팅 / 프로젝트 상세 페이지 (R2 밖)
- 다크·라이트 토글 (resume가 다크 전용)
- CMS·API·DB — 콘텐츠는 `data/*.ts` 정적
- 폼 백엔드 — Contact는 `mailto:` + 클립보드 복사
- `sitemap.ts` — 단일 페이지에 불필요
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
