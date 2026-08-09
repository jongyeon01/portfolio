# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요
Next.js 16 App Router + React 19 + Tailwind v4 + GSAP 기반 포트폴리오. **메인 1페이지(Hero·Project·Contact 3섹션) + 프로젝트 상세 라우트 `/projects/[slug]`**(R8). 메인 목록은 기간·이름·대표 이미지만 노출하고 나머지는 상세로 간다. 다크 테마 + accent `#f17400`은 `/Users/jongyeon/projects/personal/resume`와 완전 통일.
**현재 상태: 전 Phase(0~6) 완료. 남은 것은 콘텐츠 — 대표 이미지가 테스트 JPG(`projects.ts:31,50`), Live 링크가 `example.com`(`projects.ts:40,56` + `profile.ts`의 Resume 링크)이다. `projects.ts:56`의 resume Live와 `profile.ts`의 Resume는 **같은 사이트라 같은 값**이 들어가야 한다 — 한쪽만 고치면 어긋난다. 실데이터 투입 후 §9 성능을 재측정하고 미참조 `placeholder.webp`를 정리한다.** 원격 `origin` = `github.com/kjjyyy01/portfolio`.

## 작업 방식 — omc 전용 (필수)
- **이 포트폴리오는 oh-my-claudecode(omc) 스킬로만 제작한다.** 임의 수작업 구현 금지 — **Phase 0~6 완료로 해제됨(맨 아래 항목 참조)**. 아래 Phase별 명령은 이제 이력이다.
- 계획: `/oh-my-claudecode:plan` — 계획서 `.omc/plans/portfolio-gsap-plan.md`가 **단일 출처**
- 실행: `/oh-my-claudecode:ralph` — Phase 단위. Phase가 직렬 의존이라 `/team`·`/autopilot`은 쓰지 않는다(`globals.css`·`lib/gsap.ts` 단일 출처 충돌)
- **Phase별 실행 명령은 계획서 §7 표에 기록되어 있다.** 그 표를 따른다.
- 연출 검증: `/oh-my-claudecode:visual-verdict` — 애니메이션은 빌드가 통과해도 어색할 수 있어 눈 검증 필수
- **구현 후 반드시 눈으로 확인한다(§9 철칙).** 완료 판정 = 수치 측정 **AND** 실제 화면 확인. 숫자만 보고 "통과"라고 보고하지 않는다. 시각 변경은 **스크린샷을 실제로 열어본다** — 최소 2개 폭 × (애니메이션이면) 최소 2개 시점. DOM 조회·computed style·타이밍 로그는 화면이 아니다.
  - 실제 사례(Phase 3): 진행 라인이 2~3조각으로 끊겼는데 `dasharray`·타이밍·기기 5종·콘솔을 다 재고 "전 항목 통과"로 보고했다. **수치는 전부 정상이었고** 깨진 곳은 렌더 단계라 DOM 값으로는 원리상 안 잡혔다.
- 품질 사이클: `/oh-my-claudecode:ultraqa --build --lint` → `/oh-my-claudecode:verify`
- 구조 문서화: `/oh-my-claudecode:deepinit`으로 CLAUDE.md 갱신(Phase 1 이후)
- **계획서 밖 작업 금지 — 단, Phase 0~6이 전부 끝난 지금은 해제된다(2026-08-05).** 전 Phase 완료 후의 개별 수정(연출 튜닝·버그·콘텐츠 교체)은 계획서 갱신 없이 바로 착수한다. `ralph`로 Phase를 다시 돌 필요도 없다. 계획서는 **완료된 설계 기록**으로 남기고, 지금부터의 변경은 `docs/history.md`에 적는다. 미완 Phase가 남은 작업이라면 종전대로 계획서를 먼저 갱신한다.
  - 해제 후에도 유지되는 것: **§9 눈 검증 철칙**, 아래 핵심 원칙 전부, `npm run lint && npm run build` 무경고 통과.
  - 구조를 바꾸는 변경(섹션 추가·스크롤 아키텍처 교체)은 여전히 계획서를 먼저 고친다. 해제 대상은 기존 골격 안에서의 수정이다.

## 개발 명령어
`npm run dev` / `npm run build` / `npm start` / `npm run lint` / `npm test`(Vitest, 순수 로직만) / `npm run test:watch`. CI(`.github/workflows/ci.yml`)가 push·PR에서 lint → test → build를 같은 순서로 돌린다.

## 핵심 원칙
- **ScrollSmoother·프리로더는 메인 `page.tsx`에서만 기동**한다. `layout.tsx`에 올리면 안 된다 — ScrollSmoother가 `body.style.height`를 잡고 `#smooth-content`에 transform을 거는데, 라우트 전환으로 content가 교체되면 이 값들이 이전 페이지 기준으로 남아 스크롤 범위가 깨진다. 상세는 네이티브 스크롤.
- **고정 요소는 ScrollSmoother wrapper 바깥**: 앰비언트 광원(`#ambient`)·프리로더·커서·Contact. `transform`이 걸린 `#smooth-content` 안에 두면 `position: fixed`의 기준계가 붕괴한다 — **의사요소도 마찬가지**.
- **ScrollSmoother는 `isDesktop` 분기에서만 기동**한다(`SmoothScroll.tsx`). 켜지는 순간 wrapper가 `fixed`가 되어 흐름에서 빠지므로 **wrapper 바깥의 `static` 요소는 문서 최상단에 깔려 사라진다** — 그래서 같은 분기가 `#contact`를 `is-fixed`로 만들고 `#contact-spacer` 높이를 Contact 실측값(`ResizeObserver`)으로 채운다. 모바일·reduced는 네이티브 스크롤.
- **커서 추적 광원은 제거했다(2026-08-09, 사용자 판단 — "주황색 스프레이가 따라온다").** 남은 것은 `#ambient` 본체의 **고정** 3중 그라디언트뿐이다. 지운 짝은 둘이고 **한쪽만 지우면 안 된다**: `globals.css`의 `@media (pointer: fine) { #ambient::after }`와 `Hero.tsx`의 `pointermove → --mx/--my` quickTo. JS만 지우면 그라디언트가 폴백 `0`(좌상단)에 굳고, CSS만 지우면 리스너가 죽은 변수를 갱신한다. `#ambient`가 `z-20`으로 콘텐츠 **위**에 얹혀 있어 목록 대표 이미지(화면 절반을 차지하는 어두운 사진) 위에서 알파 7%가 특히 도드라졌다. **다시 넣는다면 `MQ.finePointer`도 함께 돌아온다** — 지금 그 키의 소비자는 Contact 마그네틱 하나다.
- **커스텀 커서(`Cursor.tsx`)는 `layout.tsx`에 마운트한다** — 상세 라우트에도 링크가 있어 메인 전용인 프리로더·ScrollSmoother와 소비 범위가 다르다. `<body>` 직속이라 wrapper 바깥 조건도 만족한다. `z-60`(프리로더 50 위 — 커튼 위에서도 커서는 보여야 한다). `MQ.finePointer` 게이트이고 초기 `visibility: hidden`은 CSS가 잡아 **JS가 없거나 터치면 숨은 채 남는다**. 네이티브 커서를 끄는 `[data-cursor="custom"]`은 **JS가 기동한 뒤에만** 붙인다(CSS 미디어 쿼리로 두면 JS가 죽었을 때 아무 커서도 없다) 그리고 **자손 선택자가 필수다** — UA가 `a:any-link`에 `cursor: pointer`를 줘서 html에만 걸면 링크 위에서 네이티브 화살표가 되살아난다. 판정은 `pointerover`로 한다(경계 통과 시에만 발화 — `pointermove`마다 `closest`를 도는 것보다 싸고 링크 자식으로 들어가도 유지된다). `document`의 `pointerleave`는 **bubble로 걸면** 창을 벗어날 때만 발화한다(실측 `target === document` 1건) — capture로 걸면 요소 간 이동에서도 터진다.
- **`FaArrowCircleRight`에는 뒤판이 반드시 붙는다(2026-08-09, 사용자 제보).** 이 아이콘은 원에서 화살표를 **도려낸** 모양이라 그 구멍으로 뒤 텍스트가 그대로 비쳐 화살표가 조각나 보인다(실측: 흰 헤드라인 위에서 구멍 안 흰 픽셀 54개 → 뒤판 후 **0개**). 원(28px)보다 작은 **24px `rounded-full bg-bg`**를 뒤에 깔아 막는다 — 같으면 accent 테두리 밖으로 검정이 새고, 24px면 사방 2px 여유가 남는다. **아이콘에 `relative`가 필요하다**: 뒤판이 positioned라 그냥 두면 정적인 아이콘 **위**를 덮는다(같은 스태킹 컨텍스트에서 positioned가 먼저 올라온다). 둘을 `data-cursor-arrow` 래퍼 span으로 묶어 morph가 한 번에 잡는다 — 같은 속성을 두 요소에 걸면 `querySelector`가 하나만 집어 뒤판이 전환에서 빠진다.
- **커서 위치에는 이징도, rAF 합류도 걸지 않는다(2026-08-09, 사용자 제보 2회).** 감도가 OS 포인터와 1:1이어야 한다 — 세 번 되돌렸다: ① `DUR.quick` lerp → "느리고 끊으면 휙 휙"(뒤처졌다 몰아서 따라붙는다) ② `gsap.quickTo`에 `duration: 0` → **트윈이 갱신을 멈춘다**(실측 포인터 500,500인데 커서 170,126에 굳음). reduced는 트윈이 아니라 `gsap.set`으로 간다 ③ `gsap.ticker`로 쓰기 합류 → **오히려 지연을 만든다**: 티커는 ScrollSmoother와 공유하는 루프라 그 프레임의 rAF가 지난 뒤 도착한 이벤트는 한 프레임(8~16ms)을 통째로 기다린다. 이벤트 쪽 적체는 없다(브라우저가 고빈도 입력을 합쳐 최신 샘플만 넘긴다). **정답은 핸들러에서 즉시, `quickSetter("css")`로 x·y를 한 번에** — 둘로 나누면 이벤트당 transform을 두 번 다시 그린다(실측 200 이벤트 → 400 쓰기 → 211). 남는 비용은 페인트뿐이고 `#cursor`의 **`will-change: transform`**이 막는다(승격이 없으면 커서가 지나가는 자리마다 종이 질감과 `#ambient` 그라디언트 3겹이 매 프레임 다시 래스터된다). 실측 프레임 간격은 커서 켬 16.6ms 대 끔 16.7ms로 **구분 불가**다.
- **배경 질감은 종이(벨럼) 재질이다(2026-08-09). 오버레이가 아니라 배경이다.** 배경이 `#000` 단색이라 밋밋하다는 제보에서 시작했다 — 실측으로 그 영역은 **평균 0.00 / 표준편차 0.00**, 수학적으로 완전 평탄한 검정이었다. 질감을 22종까지 실제 페이지에 주입해 세 차례 대조했고, 사용자가 "배경 패턴이 아니라 재질"을 원해 최종 선택됐다. **전면 오버레이(`body::after`)로 얹으면 안 된다** — 격자를 그렇게 넣었을 때 대표 이미지 위로도 지나가 사진에 모기장을 씌운 꼴이 됐다(실측: 사진 영역 열간 최대 점프 60.5 대 배경으로 내리면 13.6 = 사진 자신의 변화량).
- **질감을 거는 곳은 `body`와 커튼 둘이다.** `#contact`과 상세 `<main>`은 `mx-auto max-w-content`인 중앙 컨테이너라 전폭이 아니지만(1920px 초과에서 좌우 경계가 드러난다) **둘 다 자기 배경색이 없어 `body`가 비쳐 보인다** — 그래서 `body` 한 곳이 리빌 푸터와 상세 라우트를 동시에 덮고, `body`를 가리는 유일한 불투명 층인 커튼만 `data-texture`를 따로 갖는다(`page.tsx`). **셋에 중복으로 걸면 안 된다**: 비쳐 보이는 `body` 질감 위에 오프셋이 다른 두 겹이 겹친다. 두 층의 타일 원점은 문서 좌표에서 같아 **정지 상태 위상차 0px**이고, 스크롤 중에만 ScrollSmoother lerp만큼(커튼은 transform, `body` 배경은 네이티브) 리빌 경계에서 **15px** 어긋난다 — 눈에는 안 잡힌다. **요소 박스에 고정되는 형태(등고선·앰비언트 메시)는 이 2층 배치에서 쓸 수 없다** — 커튼과 `body`의 중심이 달라 경계에서 어긋난다. 타일 패턴·재질만 가능하다.
- **`feTurbulence` 타일의 이음매는 `filterUnits='userSpaceOnUse'`로 필터 영역을 타일과 같게 못 박아 잡는다.** 기본 필터 영역은 대상 사각형의 **−10%/+20%**라 200px 타일에서 실제 영역이 240px가 되어 `stitchTiles`가 타일과 어긋난다. 실측(경계 인접 열 점프의 z-score): 장섬유 **14.37 → −1.14**, 거친 노이즈 7.64 → 1.98, 잔 입자 1.88 → −1.04. **1차 대조에서 콘크리트·종이 결을 "이음매 때문에 탈락"으로 판정한 것은 재질의 문제가 아니라 이 설정 문제였다** — 노이즈 계열을 손볼 때마다 이 속성을 확인한다.
- **재질의 알파는 SVG `rect`의 `opacity`로 준다 — 요소 배경에는 레이어 `opacity`가 없다**(첫 배치 비교에서 이걸 빼먹어 순백으로 렌더돼 대조가 무효였다). 값은 캔버스 `getImageData`로 픽셀 분포를 읽어 **대비 4.505를 만족하는 최대 알파를 이분탐색**해 정한다. `--color-text-muted`가 `#000`에서 4.56:1이라 여유가 **0.06뿐**이고, 재질은 면적을 다 덮어 그 여유를 전부 쓴다 — **격자(1.6%만 덮어 2.17)와 달리 둘을 병행할 수 없다.** **"비용 = 배경 평균"이 아니다**: 같은 산술 평균에서 분산을 키운 조합들이 muted 4.481~4.495로 AA를 깼다 — 감마가 비선형이라 밝은 픽셀이 luminance에 더 크게 기여해 분포가 넓으면 같은 평균에서도 실효 밝기가 높다. **대비를 직접 기준으로 잡는다.**
- **"질감을 더 진하게"는 알파가 아니라 결의 굵기로 얻는다(2026-08-09).** 대비 4.505 고정 후 재최적화한 결과, 결을 굵게(×0.5) + 스트레치 6이 눈에 보이는 강도(2×2 평균 후 std) **2.99**로 알파만 한계까지 올린 경우(2.26)보다 32%, 처음 값(1.93)보다 **55%** 크고, 배경 평균은 오히려 **낮다**(6.24 대 8.79 — 검정을 덜 들어올리면서 더 진해 보인다). 더 굵게(×0.5+스트레치 8)는 2.73으로 되레 떨어진다. 렌더 실측으로도 확인됐다: 원시 std는 3.94 대 4.29로 **낮은데** 2×2는 2.97 대 2.22, 4×4는 1.79 대 0.93이다. **알파를 올리는 건 마지막 수단이다.** 현재값 `baseFrequency '0.25 0.35'` / 옥타브 3 / 스트레치 ×6 / `opacity 0.077`.
- **질감 비교는 '같은 대비 비용'으로 맞춰야 한다.** 질감마다 밝기 기여가 달라 알파를 그대로 두면 **진하기 차이를 성격 차이로 오인한다.** 전부 같은 알파로 1차 촬영 → 배경 평균을 재서 → 목표 평균에 맞게 알파를 역산해 2차 촬영한다(합성은 알파에 선형이라 1회 보정으로 정확하다). **그리고 수치 1위는 자주 눈으로 탈락한다**: 가죽(turbulence 0.3)은 std 13.55로 최고였지만 3배 확대에서 가죽이 아니라 모래·화면 노이즈였고, `bf 0.18`+옥타브 1은 2×2 기준 최고였지만 초점 안 맞은 구름 얼룩이었다. 그 외 탈락 — 리넨 위브(두 방향 노이즈를 screen으로 합쳐 상쇄, 같은 비용에서 강도 1.54), 브러시드 메탈(스캔라인 아티팩트로 읽힘), 하프톤·16px 격자(본문과 경쟁), accent 틴트 그레인(RGB 노이즈가 비상관이라 주황이 아니라 얼룩진 색 노이즈 — 브랜드색 입자를 원하면 단일 채널 노이즈에 accent를 곱하는 다른 경로가 필요하다).
- **레이어 순서(§5.3)**: 광원 `z-20`(콘텐츠 **위** 오버레이) > wrapper `z-10` > `#contact` `z-1`. 불투명 커튼은 `page.tsx`의 섹션 묶음 div(`bg-bg`)가 맡고, `#smooth-wrapper`·`#smooth-content`는 `pointer-events: none`(커튼만 `auto`) — 안 그러면 fixed wrapper가 푸터 클릭을 가로챈다.
- **디스플레이 타이포는 `.text-fit-display`**: 글자 수(`--fit-ch`)로 크기를 역산해 거터를 채운다(§13.4). 문자열 성격이 다르면 `[--display-char-width:N]`(글자 실측폭)로, **크기 자체를 줄이려면 `[--display-fill:N]`**(거터 채움 비율, 기본 1)으로 나눠 조정한다 — 의미가 다른 두 값을 한 변수에 섞으면 문자열별 튜닝이 뭉개진다. Hero는 `0.85`. **0.75 이하는 375px에서 `clamp` 하한(1.5rem)이 계산을 눌러 거터를 넘는다.** 계산은 소비 지점 규칙에 두고 기본값은 `var()` 폴백으로 — `:root`에 두면 치환이 굳고, 규칙 안에 두면 Tailwind 유틸을 누른다.
- **컬러(최우선)**: resume `src/app/globals.css:3-20`의 `:root` + `@theme inline` 블록을 **복사 이식**. 재타이핑 금지(오타 = 요구사항 위반). `--color-bg #000` / `--color-bg-elevated #0a0a0a` / `--color-text #f0f0f0` / `--color-text-muted #757575`(검정 배경 4.56:1 — `#737373`은 AA 미달이라 resume 원본과 함께 올렸다) / `--color-accent #f17400` / `--color-border rgba(255,255,255,0.14)`.
- 색은 Tailwind 유틸(`bg-bg`, `text-accent`, `border-border`)로만 쓴다. `.tsx`에 hex·rgba 리터럴 0건.
- accent 파생: 강조는 `text-accent` 단색, 태그·배지는 원색 금지(`border-accent/25` + `bg-accent/[0.07]` + `rounded-[5px]`, pill 금지).
- **UI 프리미티브는 `components/ui/`의 shadcn 패턴(§13.11) — 단, "패턴만" 채택했다.** `npx shadcn init`을 돌리면 안 된다: shadcn의 `--accent`는 "hover 표면 틴트"(무채색)인데 여기서는 브랜드 오렌지라 **같은 이름이 정면 충돌**하고, `globals.css:6-16`은 resume 복사 이식 "변경 금지" 구역이다. `components.json`·shadcn 토큰 레이어·`lucide-react`·`@radix-ui/*` 전부 없다. deps는 `cva`/`clsx`/`tailwind-merge` 3개뿐. `npx shadcn add`로 뭔가 가져오면 `bg-primary` 같은 **없는 토큰**을 참조하므로 반드시 이 팔레트로 다시 스키닝한다.
- **`<a>`에는 `Button`이 아니라 `buttonVariants()`를 className에 건다**(shadcn 링크 규약). `asChild`/`@radix-ui/react-slot`을 두지 않는 이유다. `<button>`만 `Button`을 쓴다 — React 19라 `ref`가 prop으로 그대로 통과해 Contact COPY의 GSAP 마그네틱이 살아 있다.
- **`cn()`은 기본 `twMerge`가 아니라 `extendTailwindMerge`다(`lib/utils.ts`).** tailwind-merge는 `@theme`으로 만든 유틸을 전부 '색'으로 오인한다 — 실측 `twMerge("text-meta text-text-muted")` → `"text-text-muted"`로 **`text-meta`가 통째로 사라진다**(크기만이 아니라 행간·자간·굵기까지 붙이는 유틸이라 타입 규격을 잃는다).
- **등록은 `classGroups`가 아니라 `theme` 키로 한다.** v4의 `--spacing-*` 하나가 `p-`·`m-`·`gap-`·`h-`·`inset-`을 전부 만들어서, 축을 열거하면 빠뜨린 축이 구멍으로 남는다(실측: `p/px/py/pt/pb/w`만 넣었을 때 `mt-section mt-10`이 둘 다 살아남아 뒤가 앞을 못 이겼다). `theme.spacing` 한 줄이면 파생 유틸이 다 따라온다. **`--font-*`·`--color-*`는 등록하지 않는다** — 기본 동작이 이미 옳다(`font-display-kr font-normal` 공존, `bg-bg bg-bg-elevated` 덮어쓰기 검증). **`@theme`에 `--spacing-*`·`--text-*`·`--container-*`를 추가하면 `lib/utils.ts`도 함께 고친다.**
- **Separator는 만들지 않는다.** 이 레포의 `border-t`는 전부 콘텐츠 컨테이너 자신의 테두리지 독립 구분 요소가 아니다(목록 행은 `<a>`가 직접 갖는다). 별도 노드를 끼우면 흐름과 행 히트 박스가 달라진다.
- **`inline-block` 배지를 `<li>` 안에 넣으면 `<li>`에 `flex`를 준다.** 배지가 베이스라인에 앉아 디센더 공간이 남는다(실측 li 27 대 배지 25).
- 폰트는 resume와 동일 — 제목 Syne, 본문 Outfit(`next/font/google`). **한글 디스플레이만 예외로 Black Han Sans를 추가**했다(`--font-display-kr` → `font-display-kr`). Syne는 라틴 전용이라 **교체가 아니라 추가**이고 영문 티어(상세 제목·Contact 이메일)는 그대로 Syne다. **400 단일 웨이트라 `font-normal`을 반드시 함께 건다** — `text-display-hero`의 800이 걸리면 합성 볼드로 획이 뭉갠다. `subsets`는 `["latin"]`만 유효하다(Google Fonts가 `korean`을 노출하지 않고, 한글은 unicode-range 청크로 딸려 온다).
- **줄별 `charWidth`는 `profile.ts`가 갖는다(추측 금지, 실측값).** 글자 수만으로 크기를 역산하면 글자마다 폭이 달라 줄 폭이 어긋난다(영문 실측 799/1051/1087px — `I BUILD`는 7자 중 3자가 `I`·공백이라 288px 짧았다). **추측값을 넣으면 오차가 `--display-fill`과 상쇄돼 두 값 다 뜻을 잃는다** — 0.97로 뒀더니 실제 채움이 0.85가 아니라 0.71이었다. **문구를 바꾸면 반드시 다시 잰다(§13.4 P24).**
- **Hero의 `--display-fill`은 `lg`로 갈린다 — 폭이 아니라 세로 예산 때문이다.** 한글 3줄은 라틴보다 훨씬 높아 1440×900에서 0.85면 헤드라인이 525px가 되어 role 라벨과 SCROLL 힌트를 깔고 앉는다(실측 겹침). 좁은 화면은 3줄이 작아 세로가 남으므로 0.85 그대로 — `lg`에서는 폭의 37%만 쓴다. **기준 뷰포트는 900이 아니라 720이다.** 앵커 버튼(83px)이 들어온 뒤 1280×720에서 `lg:0.48`은 예산을 정확히 0으로 만든다(실측 heroH 720 = vh 720, role 바로 밑에 헤드라인이 붙는다). `lg:0.44`라야 720에서 13px, 900에서 55px이 남는다.
- **Hero 세로 배치에 `justify-between`을 쓰지 않는다.** 남는 세로를 role↔헤드라인과 CTA↔SCROLL에 통째로 나눠 넣기 때문에 **뷰포트가 높을수록 라벨이 헤드라인에서 멀어진다**(1440×1200에서 150px 이상 — 사용자 제보). 텍스트 3종(role·헤드라인·서브)을 한 부모에 넣어 `gap-5`(20px) 등간격으로 묶고, 그 묶음에 `my-auto`를 걸어 남는 세로를 **묶음 바깥**으로 몬다(SCROLL은 그래도 바닥에 선다). CTA만 바깥에 남아 40px(§13.5 간격 스케일)을 유지한다. **하한은 1280×720이다** — gap 20/20/40일 때 CTA↔SCROLL이 18.6px 남는다(8/8/40이던 시절엔 35.3px, 24/40/40이던 시절엔 7px이었다). 여기서 더 벌리면 SCROLL이 하단 패딩을 먹고 밀려난다.
- **헤드라인 gap은 잉크 기준으로 트림해야 눈에 보인다(P31).** `line-height: 0.85`는 line box를 잉크와 어긋나게 만든다 — 실측(1280) 잉크가 박스 위로 0.047em 넘치고, 디센더 없는 한글이라 아래로는 0.137em이 빈 공간이다. 그래서 레이아웃 gap이 위아래 똑같이 8px이어도 **눈에는 위 2.2px / 아래 25px**로 보였다(사용자 제보). **행간을 키우는 건 해법이 아니다** — half-leading이 위아래에 똑같이 붙어 두 gap이 나란히 커질 뿐 차이 22.8px는 그대로고, 헤드라인이 51.7px 높아져 720에서 `--display-fill`까지 줄여야 한다. 대신 **바깥 두 모서리만** 마진으로 상쇄한다: 첫 줄 `mt-[0.047em]`, 마지막 줄 `mb-[-0.13em]`(0.137이 아닌 건 진입 중 `overflow: clip`에 밑동이 스치지 않게 남긴 여유). **`em`은 h1이 아니라 그 줄의 `.text-fit-display`에 걸어야 한다** — 줄마다 font-size가 다르고 h1은 또 다른 값이라 기준이 어긋난다. 줄 사이는 건드리지 않는다(그 밀착이 디스플레이 인상이다). **문구·행간을 바꾸면 `measureText`로 다시 잰다.**
- **Hero role 라벨은 배지가 아니라 양옆 DrawSVG 라인이다.** 레퍼런스(k3studios.ae)를 그대로 옮기면 §13.8 배지 규격과 형태가 겹쳐 인상이 남의 것이 된다 — 대신 이 레포에 이미 있는 언어(프리로더 진행 라인·`AccentLink` 밑줄의 DrawSVG)를 재사용한다. 선은 `flex-1 max-w-12`라 남는 폭을 먹되 48px에서 멈추고 좁은 화면에서는 알아서 줄어든다(텍스트는 `shrink-0`, 실측 폭 217px). 진입에서 **가운데에서 바깥으로** 그어진다 — 왼쪽은 `100% 100%` → `0% 100%`, 오른쪽은 `0% 0%` → `0% 100%`. 글자·선 모두 accent.
- **Hero role 라벨의 한글 이름은 `profile.nameKo`, OG는 `profile.name`(라틴).** 같은 값으로 합치면 안 된다 — OG 서브셋 TTF에는 한글이 statement 문구 글자만 들어 있어 `김종연`이 **리눅스 빌드에서만 두부**가 된다. 라벨 문자열은 마크업과 ScrambleText 목표가 **같은 상수**(`roleLine`)여야 한다 — 갈라 두면 스크램블이 끝난 뒤 다른 문자열로 굳는다.
- **Hero 앵커 버튼은 `href`를 남기고 `jump()`가 가로챈다(§6.1).** ScrollSmoother가 `body.style.height`를 잡는 순간 **네이티브 해시 앵커가 죽는다** — 역방향 Flip에서 이미 실측한 문제다(해시가 있어도 `scrollTop 0`). 스무더가 있으면 `smoother.scrollTo`, 없으면(모바일·reduced) `window.scrollTo`. **Contact의 목적지는 `#contact`가 아니라 `ScrollTrigger.maxScroll(window)`다** — 데스크톱에서 Contact는 wrapper 바깥 `fixed`라 문서 좌표가 없고, 커튼이 다 걷히는 지점이 곧 문서 끝이다. `href`를 지우면 안 된다(JS 없는 환경의 유일한 경로). 중클릭·modifier는 그대로 브라우저에 넘긴다.
- **Hero에 요소를 추가하면 진입 타임라인에도 넣는다.** 타임라인 밖에 남으면 마크업 그대로라 **커튼이 걷히는 순간 그것만 먼저 보인다**(앵커 버튼에서 실측). 서브·힌트와 같은 `fromTo([subEl, ctaEl, hintEl])`에 얹는다 — 별도 트윈을 만들면 duration·ease가 갈라져 한 흐름으로 안 읽힌다.
- **OG에 한글이 있으면 폰트 파일을 반드시 동봉한다.** `next/og`가 번들하는 건 `Geist-Regular.ttf`(라틴 전용) **하나뿐**이다. OG는 **빌드 머신에서 굽는 정적 PNG**라 로컬 macOS에서는 시스템 한글 폰트로 폴백해 멀쩡히 보이지만 **Vercel(리눅스) 배포본만 두부가 된다.** `src/app/og-display-kr.subset.ttf`(Black Han Sans 서브셋, 975KB→9.4KB)를 `fonts`로 넘긴다 — **`fonts`를 주면 satori 기본 폰트가 대체되므로 라틴 글자까지 같은 폰트에 넣어야** 이름·역할 줄이 살아남는다. 재생성 명령은 `docs/history.md`.
- **`querySelector(...)!`를 쓰지 않는다.** `!`는 `strict`를 그 지점에서만 끈다 — 마크업에서 id를 지우면 **컴파일은 통과하고 null에 트윈이 걸려 연출이 통째로 죽는다**(프리로더에서는 커튼이 안 걷혀 K16 페일세이프 10초를 기다려야 화면이 나온다). 요소를 모아 잡고 하나라도 없으면 연출만 건너뛴다(`Hero.tsx`·`Preloader.tsx`의 널 가드). ESLint `@typescript-eslint/no-non-null-assertion`으로 못 박으려 했으나 `eslint.config.mjs`가 훅으로 보호돼 있어 **아직 규칙은 없다 — 사람이 지킨다.**
- **테스트는 순수 로직만**(`src/**/*.test.ts`, Vitest). DOM·GSAP 연출은 §9 눈 검증이 맡는다 — jsdom으로 흉내 내면 통과해도 화면이 깨진 걸 못 잡는다. 현재 대상은 `cn()`의 토큰 병합(실제로 두 번 깨졌던 조합)과 `projects` 데이터 무결성(슬러그 유일성·썸네일 실재)이다.
- **에러 화면은 `error.tsx`/`global-error.tsx`/`not-found.tsx` 3종.** Next 16의 에러 경계 prop은 `reset`이 아니라 **`retry`**다(구버전 문서와 다르다 — `node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md`). `global-error.tsx`는 루트 layout을 **대체**하므로 자체 `<html>`/`<body>`가 필수고 layout이 주던 폰트 변수가 없다 — 그래서 거기서만 디스플레이 서체를 쓰지 않고 `globals.css`를 직접 import한다.
- 애니메이션은 **GSAP만**. framer-motion·Lenis·three.js 등 추가 금지(스크롤은 ScrollSmoother).
- 모션 상수는 `lib/gsap.ts` 단일 출처(`EASE`/`DUR`/`STAGGER`). 컴포넌트에 duration 리터럴 금지. UI 반응은 300ms 이하.
- GSAP 호출은 전부 `useGSAP(() => {...}, { scope })` 안에서(React 19 Strict Mode 이중 마운트 대응).
- `position: fixed` 요소는 ScrollSmoother wrapper **바깥**에 둔다. 프리로더·커서·리빌 푸터가 해당.
- 3분기 대응 필수 — `gsap.matchMedia()`로 desktop / mobile / `prefers-reduced-motion: reduce`. reduced에서는 pin·scrub 없이 최종 상태 즉시 표시.
- **폭만으로 기기를 가르지 않는다.** 태블릿 가로는 1024px를 넘는 터치 기기라 `min-width`만 쓰면 데스크톱 분기에 들어간다. `isDesktop`은 `(pointer: fine)` AND, `isMobile`은 "좁은 화면 **또는** `pointer: coarse`"의 콤마 목록(`(A or B)` 괄호는 구형 Safari가 무시해 분기가 사라진다). 검증은 매 Phase **375 / 768 coarse / 1024 coarse / 1440 fine** 4종(§5.1 기기 매트릭스).
- **목록 행에는 진입 연출을 두지 않는다(2026-08-09, 사용자 판단 — "굳이 불필요").** 세 번 시도했고 세 번 다 걷어냈다: ① `y:48` + 줄 마스킹 → 한 덩어리로 떠 시차가 안 읽혔고 **복귀 Flip 목적지를 흔들었다**(P34) ② `clipPath` 커튼 + 순차 시차 → **기간·제목을 체감조차 못 했다**(면적비 이미지 94만 : 제목 3만 : 기간 1,600px²인데 같은 위계로 다뤘고, `EASE.settle`이 36%에 88%를 진행해 "겹쳤다"는 게 duration 기준일 뿐이었다) ③ 슬라이드 리빌 + 줌 → 체감은 확보했으나 사용자가 불필요로 판단. **다시 넣는다면 SplitText 분할·`fonts.ready` 대기(K6)·복귀의 `progress(1)`·`focusin` 핸들러 넷이 함께 돌아온다** — 마지막 둘은 진입 때문에 생긴 부채다(포커스 가능한 자손이 숨는 순간 키보드 접근이 끊긴다). **진입은 반드시 프레임 안쪽만 움직여야 한다**: 행 박스가 흔들리면 복귀 Flip 목적지가 따라 움직여 클론이 제자리에 붙박인 채 걷힌다. 프레임에 `y`를 쓸 자리가 없다는 것도 그대로다 — 프레임은 Flip 목적지다. (오버스캔 박스의 `y`를 패럴랙스가 매 프레임 덮어쓰던 제약은 그 패럴랙스를 걷어내며 사라졌다.)
- **이 섹션에 남은 연출은 셋이다**(진입과 무관하게 유효): 진행 게이지 레일(핀 + DrawSVG), 호버 밝기(`canHover` 게이트 + `active:` 대응), `flip-route`의 라우트 전환(R4 요건). **넷째였던 `ProjectImage` 패럴랙스는 2026-08-09에 걷어냈다** — 상세와 크롭이 어긋나 복귀에서 사진이 튀었다(아래 패럴랙스 항목). **"Project 섹션 애니메이션 제거"는 행 진입만 가리켰다** — 남은 셋은 유지 대상이다.
- **`first:`/`last:`는 부모가 아니라 자기 형제를 본다.** 목록 행 간격을 `<a>`에 `mt-16 first:mt-0`으로 걸면, `<a>`가 늘 `<li>`의 **유일한 자식**이라 `:first-child`가 모든 행에 참이 되어 `mt-16`이 통째로 죽는다(실측: 다음 행의 `border-t`가 앞 행 제목에 0px로 붙어 구분선이 밑줄로 읽혔다). **간격은 반복되는 요소 자신(`<li>`)에 건다.**
- **`max-w-content`(`--container-content` 120rem)는 Hero·`#work`·Contact·상세 `<main>` 전부에 건다.** 거터만으로는 초광폭에서 이미지가 무한정 커지고(실측 2560: 2362×1329), **한 곳이라도 빠지면 1920px을 넘는 화면에서 축이 갈린다** — `#work`만 중앙 정렬돼 좌측이 `(vw-1920)/2` 만큼 더 들어갔다(2560에서 Hero 96px 대 `#work` 416px, 사용자 제보). 예전에 Hero·Contact를 제외했던 건 `.text-fit-display`가 `100vw`로 역산해 글자가 컨테이너를 넘었기 때문인데, 지금은 그 계산이 `min(100vw, var(--container-content))`다(`globals.css`). **둘 중 하나만 바꾸면 안 된다.** 목록과 상세는 **같은 값**을 써야 Flip 클론이 맞는다.
- **큰 디스플레이 텍스트는 잉크로 정렬한다(P33).** 레이아웃 박스를 같은 x에 세워도 글자마다 셀 안 여백(사이드베어링)이 달라 큰 크기에서는 눈에 보인다 — 실측 `PROJECT` 0.084em(100.8px에서 8.47px), `CONTACT` 0.058em, 한글 헤드라인 0.06em(201.6px에서 12.1px). 음수 `-ml`로 상쇄해 잉크를 축에 맞춘다. **문자열의 첫 글자가 바뀌면 `measureText`의 `actualBoundingBoxLeft`로 다시 잰다.** 46px 이하(목록 제목 등)는 2.6px이라 보정하지 않는다 — 프로젝트마다 첫 글자가 달라 값을 고정할 수 없고 눈에도 안 띈다.
- **섹션 세로 여백은 `pt-section` + `pb-section-end`**(하단이 15% 크다). 위아래가 수치상 같으면 눈에는 아래가 좁아 보인다(광학 보정). `py-section`은 쓰지 않는다.
- **Syne의 기본 숫자는 캡 높이보다 낮다.** 대문자 사이에 숫자가 섞이는 디스플레이 문자열(이메일 등)은 `[font-variant-numeric:lining-nums]`로 올린다 — 없으면 숫자만 주저앉아 보인다.
- **반응형 구조 분기는 Tailwind 내장 브레이크포인트로만** 쓴다 — `sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280 / `2xl` 1536 **다섯 개 중 상황에 맞는 것**을 고른다. `.tsx`의 `@media`·`min-[900px]:` 임의값·손수 짠 미디어 쿼리·`@theme`에 새 브레이크포인트 추가 전부 금지. `lg` 1024는 `MQ.isDesktop`의 `min-width`와 **같은 숫자다 — 한쪽을 바꾸면 둘 다** 바꾼다. 연속적으로 변하는 값은 브레이크포인트 대신 `clamp()` 토큰. **`lg:`는 "데스크톱"이 아니라 "폭 1024 이상"이라 태블릿 가로가 걸린다** — 터치 여부로 갈려야 하는 스타일은 JS 분기 클래스 토글(`#contact.is-fixed`)로 건다.
- hover 애니메이션은 `(hover: hover) and (pointer: fine)` 게이트(터치 기기는 탭에 mouseenter가 발화).
- **hover 게이트를 건 요소에는 `active:` press 피드백을 따로 준다.** `canHover` 분기는 터치에서 아예 실행되지 않아, 게이트만 걸면 터치에 누른 표시가 하나도 남지 않는다(§1 Response). 규격은 `active:opacity-70`, transform 없음.
- 프리로더 진행률은 **실제 에셋 로딩값**. 가짜 타이머 금지. 로드 실패해도 8초 내 반드시 퇴장.
- **스크롤 잠금은 스무더 유무로 갈린다(§6.0 P16)**: 있으면 `smoother.paused(true)`, 없으면(모바일·reduced) `body overflow:hidden`. 해제 시 각각 `smoother.scrollTo(0,false)` / `window.scrollTo(0,0)` 뒤에 `ScrollTrigger.refresh()`.
- **SplitText `mask: "lines"` 래퍼에는 위쪽 여유를 준다** — `gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em" })`. **0.08em으로는 모자란다**: 이 `em`은 마스크가 물려받는 h1의 크기라 줄의 크기와 다른데, `lg` 미만(`--display-fill: 0.85`)에서는 줄이 h1보다 1.4배 커서 500px 실측 여유가 **0.6px**까지 떨어졌다(반올림 한 번에 잘릴 값). 최악 조합은 공백 낀 2번째 줄(잉크 0.069em)이라 하한이 0.096em이다. 마스크 박스는 line box라 `--text-display-hero--line-height: 0.85`에서 **글자보다 낮다**: canvas 실측(1440) font 139.06 / 박스 118.20 / 잉크 ascent 105.7 → **잉크 top이 −6.1px(글자 크기의 4.4%)로 박스를 넘어** `overflow: clip`에 잘린다. 진입 내내 헤드라인 윗부분이 잘린 채 서 있다가 `buildExit()`이 `overflow: visible`을 거는 순간 튀어나온다(사용자 제보). 패딩은 클립 박스를 **위로만** 넓히고 음수 마진이 레이아웃을 되돌리므로, chars가 아래에서 올라오는 마스킹은 그대로다. **line-height를 1 미만으로 쓰는 티어에 마스크를 걸 때마다 이 계산을 다시 한다.**
- **"눈으로 봤다"가 곧 검증은 아니다 — 6px은 눈으로 못 잡는다.** 위 잘림을 처음에 스크린샷만 보고 "마스크 무죄"로 판정했다가 틀렸다(2배 해상도 축소본에서 6px은 안 보인다). §9의 눈 검증은 **수치 측정을 대체하지 않고 보완한다** — 잘림·정렬처럼 px 단위 의심은 `measureText`의 `actualBoundingBoxAscent`처럼 **재는 수단**으로 확정한다.
- **프리로더 → Hero 인계는 `lib/handoff.ts`**(형제 컴포넌트라 타임라인 직접 전달 불가). Hero는 `fonts.ready` 뒤에 paused 타임라인을 등록하고 프리로더가 커튼 도중 재생시킨다. `released` 플래그가 **신호가 등록보다 먼저 오는 경우**(강제 퇴장)를 막는다 — 안 그러면 `from` 트윈이 Hero를 숨긴 채 굳힌다.
- **큰 디스플레이 텍스트에 `background-clip: text`를 다시 들이지 않는다(P32).** 배경은 border box까지만 칠해지는데 `line-height`가 1 미만이면 잉크가 line box를 넘어(Hero 0.85에서 위로 0.047em) 그 밴드에 칠할 배경이 없고 `color`가 `transparent`라 **글자 윗면이 잘린 채 렌더된다** — 3배 확대 대조 실측에서 ㅇ의 둥근 머리가 직선으로 잘려 있었다(사용자 제보). 흰 줄은 `color`로 칠해져 멀쩡하니 **accent 줄 하나만** 잘려 보인다. 당시엔 `padding-top: 0.08em` + `margin-top: -0.08em`으로 막았고 분할 전(span)·분할 후(char) 둘 다 필요했다. **2026-08-07에 accent 줄이 그라디언트에서 `text-accent` 단색으로 바뀌며 이 경로가 통째로 사라졌다** — 단색은 `color`로 칠해져 클립을 타지 않으므로 보정도 함께 걷어냈다. 그라디언트 텍스트를 다시 쓰려면 이 보정도 같이 돌아와야 한다.
- **px 단위 렌더 버그는 `transform: scale()`로 키워서 찍는다.** 6px 절단면은 정상 배율 스크린샷에서 두 번 다 못 봤고 3배로 키우자 즉시 보였다. 측정으로 범인을 좁히고 확대 촬영으로 확정하는 순서가 맞다 — 확대본은 **가설 주입 전후를 같은 배율로 대조**해야 판정이 선다.
- **SplitText는 `background-clip: text`를 깨뜨린다.** chars에 transform이 걸리면 부모의 클립 마스크가 그 글자를 놓쳐 **줄이 통째로 사라진다**(투명 글자 + 배경 없음). 예전엔 자식 선택자로 배경을 물려받아 스스로 클립하게 했다 — 위 P32와 같은 날 단색으로 바뀌며 함께 사라졌다. 그라디언트 텍스트를 SplitText로 쪼갤 때 다시 필요하다.
- **핀과 scale은 같은 요소에 겹치면 안 된다** — 둘 다 `transform`을 쓴다. 핀은 `#hero`(section), scale·opacity는 `#hero-inner`.
- **핀과 스크럽을 떼어서 건다(P30).** 핀은 `fonts.ready` 직후 **즉시**, 스크럽만 `intro.onComplete`로 미룬다. 미루는 이유는 스크럽에만 해당한다 — 진입 중에 걸면 날아가는 chars의 중간값을 시작값으로 굳힌다. **핀까지 같이 미루면 안 된다**: 핀이 문서를 120vh 늘리는데 프리로더는 그보다 먼저 스크롤을 열어 **666ms 구멍**이 생긴다(실측: 스크롤 열림 1876ms, 핀 2542ms). 그 사이 스크롤은 핀 없는 좌표로 흐르다가, 핀이 서는 순간 ScrollTrigger가 ① Hero를 화면 top에 도로 붙이고 ② 그동안의 스크롤량을 스크럽 진행률로 재해석해 **글자가 위로 튄다**(사용자 제보). 로드당 한 번뿐이라 새로고침해야만 보인다.
- **스크럽은 별도 ScrollTrigger로 만들지 않는다 — 핀의 `onUpdate`에서 `exit.progress(self.progress)`로 돌린다.** 같은 요소에 두 번째 트리거를 걸면 `start: "top top"`이 **영영 안 걸린다**(핀이 이미 요소를 화면 top에 붙박아 둔다 — 실측 scale 1 고정). paused 타임라인에 progress를 대입하는 것은 `scrub: true`와 동작이 같다(지연 0).
- **진입 도중 스크롤이 들어오면 `takeOver()`가 진입을 즉시 끝내고 스크럽에 넘긴다.** 안 그러면 그동안 쌓인 진행률이 스크럽 생성 순간 한 프레임에 반영돼 똑같이 튄다. `progress(1)`은 `onComplete`를 부르지 않으므로 `buildExit()`를 직접 잇는다(`handoff.ts`의 `finish()`와 같은 이유). `buildExit`은 두 경로가 다 지나므로 **멱등**이어야 한다.
- **스크롤 잠금으로 이 문제를 막으려 하지 마라 — 이 사이트의 잠금은 데스크톱에서 무효다.** 프리로더의 `body{overflow:hidden}`은 `html{overflow-y:scroll}`이 무력화하고(전파가 끊긴다), `smoother.paused(true)`는 프리로더 이펙트가 `SmoothScroll`보다 먼저 돌아 `ScrollSmoother.get()`이 null이라 애초에 실행되지 않는다. **잠금 플래그만 보고 차단됐다고 판정하면 안 된다** — 실제로 `scrollTo`가 먹히는지 재라(2026-08-06에 이걸 안 재고 "구멍 0ms"로 오보했다).
- **ScrollTrigger에 붙는 트윈은 `from`이 아니라 `fromTo`.** `from`은 현재값을 목적지로 기록하는데, 프리로더 해제(K13)와 `ResizeObserver`가 부르는 `ScrollTrigger.refresh()`가 트윈을 재렌더하면 **그때의 중간값이 종착점으로 굳는다**(실측 opacity 0.26).
- **Hero 핀은 뒤 섹션의 좌표를 밀어낸다(P27).** 진입 뒤 생기며 문서를 120vh 늘리므로 ① 생성 직후 `requestAnimationFrame`으로 `ScrollTrigger.refresh()`(같은 프레임이면 핀 스페이서가 아직 레이아웃에 없다) ② Hero 핀에 `refreshPriority: 1`(전역 refresh는 모든 핀을 되돌린 상태에서 잰다). 데스크톱은 Contact의 `ResizeObserver`가 우연히 겸했을 뿐 터치 분기엔 없었다.
- **Flip 비행 중에는 목적지를 감춘다(P29).** 상세 히어로는 같은 `src`라 캐시에서 **첫 페인트부터 최종 자리에** 그려지는데 클론은 `DUR.hero` 동안 날아온다 — 감추지 않으면 그 0.9초 내내 같은 이미지가 두 장 겹친다(실측 194px 어긋남). `flip-route.ts`가 `dataset.flipping`을 켜고 `globals.css`가 `[data-flipping] main > [data-frame]`를 `visibility:hidden`으로 감춘다. **자식 선택자여야 한다** — `#smooth-content`가 `<main>`이라 후손 선택자면 떠나는 목록 행까지 사라진다. 해제는 `removeClone()` 한 곳(성공·페일세이프 양쪽이 지난다).
- **연출 검증에 시간이 모자라면 GSAP 시계를 늦춘다.** 티커는 `Date.now`를 쓰므로(`gsap-core.js:1269`) **페이지 스크립트보다 먼저** 갈아끼우면 임의 시점을 촬영할 수 있다. 모듈 로드 때 참조를 잡아 로드 후 패치는 듣지 않는다. 0.9초 트랜지션은 스크린샷 지연보다 짧아 이 방법 없이는 화면에 안 잡힌다. **단 프리로더를 찍을 때는 `#preloader{animation:none !important}`도 같이 주입한다** — K16 페일세이프(`10s`)는 CSS라 `Date.now`와 무관하게 실제 시간으로 흘러, GSAP을 얼려도 10초 뒤 프리로더가 `opacity:0`이 되어 빈 화면만 찍힌다(실측 2회 헛촬영).
- **역방향 Flip(상세 → 목록)은 목적지가 아직 없다.** `flipToList`가 클론만 띄우고 `pendingSlug`를 남기면, 목록이 마운트된 뒤 `landOnList`가 이어받는다. 전제조건 둘: ① **복귀 시 프리로더·Hero 진입을 건너뛴다**(`isReturning()` → `releaseHeroIntro(true)`) — 안 그러면 2.7초 동안 핀이 없어 `#work` 좌표가 900↔1980으로 흔들린다 ② **스크롤을 그 행으로 복원한다** — ScrollSmoother가 `body.style.height`를 잡아 **`/#work` 네이티브 앵커가 죽어 있다**(실측: 해시가 있어도 `scrollTop 0`).
- **착지 좌표는 두 번 흔들린다 — `refresh` 이벤트 한 번으로 잡으면 안 된다.** ① 핀 생성·`ScrollTrigger.refresh()`(실측 2166→4083→3386→3198) ② 스크롤 복원 뒤 스무더의 **lerp 수렴**(실측 3428→1045→338→160→114). rAF 폴링으로 **값이 2프레임 연속 같아질 때까지** 기다리고, 그 대기를 **스크롤 전후 두 번** 돌린다(한 번만 하면 33px 어긋난다).
- **복귀 Flip은 비행 거리를 만들지 않고 0으로 못 박는다(P35 — P34를 뒤집었다).** 목록·상세 프레임은 같은 컨테이너 안 전폭 `aspect-video`라 **크기가 항상 같고**(실측 1290×726), 726px 이미지를 클릭하려면 화면 상단에 있어야 해서 두 자리가 **태생적으로 겹친다** — Flip이 만들 이동이 애초에 없다. P34는 이 겹침을 버그로 보고 `returnScroll`을 되돌려 거리를 되살리려 했으나 **실측 세 번 모두 4~15px이라 증상이 그대로였다**(당시 적힌 "141px"은 이동 거리가 아니라 목적지 행의 top 좌표다). 0.9초에 10px을 기어가면 전환이 아니라 "어긋났다가 맞춰지는 보정"으로 읽힌다. **공유 요소는 두 화면에서 같은 자리면 움직이지 않는 것이 정답**이다. `landOnList`는 목적지 행을 **기준점 아래로 끌어와** 정렬한다(`current + rowTop − anchor`, `maxScroll` 클램프). `Flip.from` 호출은 남긴다 — 델타 0이면 저절로 무동작이고, 클램프된 경우에만 남은 거리를 메우는 폴백이 된다.
- **화면 밖 히어로로는 클론을 만들지 않는다(P35).** 사용자가 실제로 본 증상은 위 10px이 아니라 이쪽이었다: 상세를 읽으며 내려간 뒤 **본문 끝 ←PROJECT**로 나가면 히어로가 화면 밖인데(실측 top −772) 그 자리에서 클론을 띄워, **보이지도 않던 이미지가 900px을 날아와 제자리를 찾는다.** 공유 요소 전환은 그 요소가 두 화면 모두에 보일 때만 뜻이 있다 — `flipToList`가 가시 면적이 절반 미만이면 클론을 건너뛰고, 그 경로는 그냥 페이지 이동이 된다. 그래도 **스크롤 복원은 해야 하므로 `pendingSlug`는 클론 유무와 무관하게 세운다**(`landOnList`가 클론 없음을 허용해야 한다). 기준점은 그때 `returnRowTop`으로 갈린다.
- **복원 기준은 스크롤 숫자가 아니라 행의 화면 위치다(P35).** 떠날 때의 `scrollTop`을 저장해 되돌리면 어긋난다 — 복귀 시 Hero 핀·Contact 스페이서 때문에 문서 좌표가 달라져 **같은 스크롤값이 다른 자리를 가리킨다**(실측: 2300을 되돌렸더니 행이 66이 아니라 1060에 앉았다). `flipToDetail`이 클릭 순간의 `frame.top`을 `returnRowTop`에 담고, 착지에서 `current + rowTop − returnRowTop`으로 되돌린다 — 클론 정렬과 **같은 식이고 기준점만 다르다**.
- **착지 중 스무더 정지는 '표식 한 번'이 아니라 매 프레임 확인이다(P35).** React 19 Strict Mode가 `SmoothScroll` 이펙트를 두 번 돌려 **인스턴스가 교체되므로**, 처음 잡은 것을 멈춰 놓고 플래그만 세우면 새 스무더가 그대로 lerp를 시작한다(실측 cy −1193 → −983). 그러면 `settle`이 2프레임 연속 같은 값을 영영 못 얻어 90프레임 타임아웃까지 헛돌고 **착지가 272ms → 1863ms로 밀린다.** `settle`의 매 프레임에서 지금 살아 있는 인스턴스를 보고 안 멈춰 있으면 멈춘다. 그리고 **비행이 없는 경로도 바로 풀면 안 된다** — 2프레임 뒤에 풀었더니 스크럽 트윈이 착지를 통째로 되돌렸다(실측 행 66 → 1060). 비행 경로와 같은 `DUR.hero` 간격을 준다.
- **복귀 스크롤을 복원한 뒤에는 착지가 끝날 때까지 스무더를 멈춰 둔다(P34).** `smoother.scrollTo(v, false)`는 `render()`로 화면만 그 자리에 그릴 뿐 **스무더의 스크럽 트윈 진행률은 건드리지 않는다**(`ScrollSmoother.js:174`). 그래서 약 200ms 뒤 그 트윈이 주도권을 가져가 **0(Hero)에서부터** 목표까지 lerp를 그린다 — 실측 `window.scrollY`는 2099로 내내 고정인데 렌더만 2099 → 233으로 무너져 800ms에 걸쳐 되올라왔다. 클론은 `fixed`라 그동안 제자리에 붙박이고 **Hero부터 Project까지 배경만 스크롤된다**(사용자 제보 "뒤로가기를 누르면 Project 섹션에 있어야지 Hero부터 스크롤되면 안 된다"). **범인 후보를 실측으로 전부 배제했다**: `refresh` 이벤트 미발화(리스너에 한 번도 안 걸림), 스무더 재생성 아님(인스턴스 동일), `paused` 아님, `smoother.smooth(0)`도 무효. **rAF로 `scrollTo`를 매 프레임 눌러 이기는 방법은 쓰면 안 된다** — `isProxyScrolling`이 켜진 채 남아 **착지 뒤 스크롤이 통째로 죽는다**(실측 native 2139인데 렌더 −2098 고정, 사용자에겐 "화면이 한 번 튕긴다"로 보였다). `paused(true)` + `scrollTop(target)` + `gsap.set("#smooth-content", {y: -target})`으로 직접 그리고, `removeClone`에서 푼다(푸는 순간 `currentY`와 네이티브가 같은 값이라 이동이 없다). 실측 배경 편차 0, 6초 관찰에도 튕김 없음, 착지 후 스크롤 정상.
- **`settle`은 잠금 여부로 기다리면 안 된다(P34).** 스크롤 복원 뒤에는 **우리가** 스무더를 멈추므로 그 가드가 자기 잠금에 걸려 90프레임을 헛기다린다(실측 비행 시작 142ms → 1617ms).
- **착지 대기 중에는 목적지도 멈춰 있어야 한다(P34).** **행 자신의 진입 트윈**(`y:48 → 0`)이 복귀에서도 재생돼 Flip 목적지가 계속 움직인다(실측 rowTop 347 → 316, 비행 시작이 1120ms까지 밀린다) — `Projects.tsx`가 복귀 경로면 `entrances`를 `progress(1)`로 즉시 끝낸다(`focusin` 핸들러와 같은 수법). **목록에 진입 연출을 추가하면 이 목록에도 넣는다.**
- **`isReturning()`을 `fonts.ready` 안에서 읽으면 안 된다(P34).** `pendingSlug`는 착지가 끝나는 순간 지워지는데 행 진입은 `fonts.ready` 뒤에 만들어져, **폰트가 늦으면 그 시점엔 이미 false다.** 그러면 진입이 그대로 재생돼 클론이 걷힌 뒤 **행이 48px 아래에서 위로 올라온다**(사용자 제보 "대표 이미지가 위로 움직이는 모션이 남아있다"). `useGSAP` 본문에서 동기적으로 `const returning = isReturning()`으로 굳혀 쓴다. **폰트가 캐시된 재방문에서는 `fonts.ready`가 즉시 resolve돼 안 드러난다** — 재현하려면 `document.fonts.ready`를 지연 프로미스로 갈아끼운다(실측 1.5초 지연 시 t=1519에 rowY 48·opacity 0에서 시작).
- **`pendingSlug`는 착지 완료 시점에 지운다.** `landOnList` 진입부에서 지우면 프리로더가 `isReturning()`을 false로 읽어 첫 방문으로 오인하고 `scrollTo(0)`으로 복원과 싸운다(실행 순서가 보장되지 않는다).
- **상세 히어로 위에 요소를 넣을 때는 흐름 밖(`absolute`)에 둔다.** `flip-route.ts:97`이 목적지 top을 `main`의 `padding-top`으로 **예측**하므로, 흐름에 넣으면 이미지가 그만큼 밀려 클론 착지가 어긋난다. 상단 복귀 링크가 `pt-section`(하한 96px) 안 `pt-10` 자리에 얹혀 있는 이유다.
- **스크롤 진입 트윈의 초기값에 `autoAlpha`를 쓰면 그 안의 링크가 탭 순서에서 사라진다.** `autoAlpha 0`은 `visibility: hidden`을 함께 걸고 숨은 요소는 포커스 대상이 아니다 — 실측: 스크롤 0에서 Tab 3회면 Hero CTA 둘 다음이 Contact라 **키보드만으로는 프로젝트 목록에 닿을 수 없었다.** 포커스 가능한 자손이 있는 블록(목록 행)은 `opacity`로 숨기고 `focusin`에서 `progress(1)`로 진입을 즉시 끝낸다. 포커스 가능한 자손이 없는 텍스트(상세 문단)는 `autoAlpha`가 그대로 맞다.
- **Flip 라우트 전환은 `lib/flip-route.ts`**(§6.2). 대표 이미지 마크업은 목록·상세가 **`ProjectImage` 공용 컴포넌트**를 쓴다 — 같은 `src`만으로는 부족하고 **프레임·크롭까지 같아야** 클론을 걷는 순간 튀지 않는다. 목적지는 지금 화면의 `#work`에서 실측해 예측한다(두 페이지가 같은 `px-gutter`/`py-section` 토큰).
- **목록 대표 이미지에 패럴랙스를 걸지 않는다(2026-08-09, P35).** 목록에만 `data-speed`를 주면 목록은 스크롤만큼 흐르고 상세는 스무더가 없어 0이라, **같은 `ProjectImage`를 쓰면서도 크롭이 다르다** — Flip 클론을 걷는 프레임에 프레임은 정렬돼 가만히 있는데 **사진만 위로 톡 튄다**(사용자 제보 + 화면 녹화 프레임 단위 실측 9px, 코드 실측 −10px). `ProjectImage`가 약속하는 "프레임·크롭까지 같다"를 지키려면 두 페이지의 오프셋이 늘 같아야 하고 그 유일한 값은 0이다. **나중에 목적지 크롭을 클론에 맞춰 넣는 우회는 원리상 막힌다**: 그 값은 스크롤이 정착한 뒤에야 알 수 있고, 그때 크롭을 바꾸면 그 변경 자체가 배경이 멈춘 프레임의 단독 사건이 된다(실측 +89px로 더 나빠졌다). **오버스캔 박스(`top:-18% / height:136%`)는 남긴다** — 이제 순수한 크롭이고 목록·상세가 같은 값을 쓴다(이미지에 CSS로 높이만 주면 `next/image`가 종횡비 붕괴로 경고한다). **패럴랙스를 되살리려면 상세 히어로에도 같은 오프셋을 주는 경로가 함께 필요하다.**
- **ScrollSmoother 안에서 `position: sticky`는 죽는다** — 콘텐츠를 transform으로 옮겨 붙을 스크롤이 없다. 고정은 ScrollTrigger 핀으로 한다.
- **요소가 보이는지를 `offsetHeight`로 재서 분기하지 않는다.** 태블릿 세로↔가로 회전은 MQ 3분기 중 **한 조건도 바꾸지 않아** `matchMedia`가 재실행되지 않는데 CSS의 `lg`는 바뀐다 — 측정 시점의 값이 굳는다. 폭으로 갈리는 JS 분기는 `MQ.wide`(= Tailwind `lg`와 **같은 1024**)를 쓴다.
- **링크를 가로채는 `onClick`은 `event.button !== 0`도 본다.** modifier 4종만 보면 중클릭이 같은 탭 이동으로 퇴화한다 — `next/link`가 `which===2`를 따로 거르는데, 먼저 `preventDefault` 하면 그 방어에 닿지 못한다.
- **진입 연출과 스크롤 연출은 진입선이 다르다.** 상세 제목은 전폭 16:9 히어로 밑에 있어 어느 데스크톱 높이에서도 접힘 언저리에 선다 — `top 85%`로 재면 1440×1080에서 42px 차이로 안 걸려 착지 직후 화면이 텅 빈다. **진입 연출은 `top bottom`**(화면에 걸리는 순간), 본문 같은 스크롤 콘텐츠만 `85%`.
- **마그네틱은 `getBoundingClientRect()`를 그대로 쓰면 안 된다** — rect는 걸려 있는 transform을 포함해서, 그 중심으로 거리를 재면 요소가 자기 이동량을 되먹어 커서에서 계속 달아난다. 현재 `x`/`y`를 빼서 정지 좌표를 복원한 뒤 잰다.
- **hover로만 보이는 SVG는 CSS가 기본을 잡는다**(`[data-underline]`의 `stroke-dashoffset`). JS가 초기화하기 전(하이드레이션 이전)과 GSAP가 아예 안 도는 reduced 분기에서 그어진 채 남는다.
- 아이콘은 전부 `react-icons`. 직접 작성 SVG는 DrawSVG 장식 라인 전용.
- **DrawSVG 대상에 `vector-effect="non-scaling-stroke"`를 붙이지 않는다.** `viewBox` 스케일이 비균등할 때(가로 막대는 항상 그렇다) 브라우저가 대시 길이를 `scaleY`로 나눠 패턴이 타일링되고 **막대가 여러 조각으로 끊긴다.** `stroke-width`는 px가 아니라 **사용자 단위**로 준다(가로선은 `scaleY`만 받는다).
- **OG 색만 `lib/og.ts`에 hex로 산다** — satori는 CSS 변수도 Tailwind 유틸도 못 읽고 인라인 리터럴만 이해한다. `.ts`에 격리해 §9의 `--include=*.tsx` hex 검사가 실제 UI 파일에 대해 유효하게 남긴다. **값의 단일 출처는 여전히 `globals.css`** — 한쪽을 바꾸면 둘 다 바꾼다. **OG 빌드에서 폰트를 네트워크로 받지 않는다**(빌드가 네트워크에 의존하면 오프라인 배포가 깨진다).
- **프리로더 카운터 크기를 건드리면 LCP 요소가 바뀐다.** 계획서 K12는 카운터를 LCP 요소로 삼아 지표를 프리로더 첫 프레임(67ms)에 고정했는데, 크기를 줄이면 그 자리가 커튼 뒤에 있는 `#hero-sub`으로 넘어가 **LCP가 2212ms가 된다**(실측, 기준 2.5s에 마진 288ms). 카운터가 LCP를 되찾는 하한은 95px다. 크기를 더 줄일 때는 §9 LCP를 반드시 다시 잰다.
- **성능 측정 시 CPU 스로틀링이 실제로 걸렸는지 확인한다.** 고정 연산 루프를 1x/4x에서 재서 비율로 검증한다(실측 17ms vs 69ms = 4.06배). 검증 없이 잰 FPS는 무의미하다. **Next 16 Turbopack 빌드는 라우트별 JS 크기를 출력하지 않는다** — `performance.getEntriesByType('resource')`의 `encodedBodySize` 합으로 잰다.
- **`ProjectImage`는 `fill`이라 `width`/`height`를 주지 않는다**(상호 배타). CLS 방어는 프레임의 `aspect-video`가 맡는다. `priority`는 **상세 히어로에만** — 목록 이미지는 접힘 밖이라 lazy가 맞고, 붙이면 LCP 요소(Hero 타이포)와 대역폭을 다툰다.
- **이미지: `next/image` + `unoptimized`, `public/projects/*.webp`는 사전 최적화.** 프리로더가 재는 URL과 실제 렌더 URL이 같아야 진행률이 화면과 일치한다 — `/_next/image?url=...` 경유 시 같은 이미지를 두 번 받고 진행률이 무의미해진다.
- 콘텐츠는 `src/data/*.ts` 정적. CMS·API·폼 백엔드 없음.
- 경로 별칭 `@/*` → `src/*`.
- Phase 종료 조건은 `npm run lint && npm run build` 무경고 통과 + 단독 커밋.

## 프로젝트 트리
```
.omc/plans/    portfolio-gsap-plan.md(계획서 단일 출처)
.github/workflows/ci.yml(lint → test → build, 시크릿 없음)
vitest.config.mts(@/ 별칭만, include는 src/**/*.test.ts)
src/
  app/         layout.tsx(폰트 3종 + metadata/OG/twitter + Cursor 마운트) page.tsx(메인 최종 골격)
               error.tsx(라우트 에러 경계 — prop은 retry) global-error.tsx(layout 대체, html/body 자체 보유)
               not-found.tsx(404 — notFound()와 없는 경로 공용)
               globals.css(토큰+타입스케일) robots.ts(전면 허용, sitemap 없음)
               opengraph-image.tsx(ImageResponse — Hero 스테이트먼트 타이포 카드)
               icon.png(파비콘 — Next `icon.*` 규약, 256px 투명 PNG)
               og-display-kr.subset.ttf(OG 전용 Black Han Sans 서브셋 9.4KB)
               projects/[slug]/page.tsx  ← Server, generateStaticParams로 전 슬러그 SSG
  components/  Hero(진입+관통+PROJECT·CONTACT 앵커 버튼, RoleLine 동봉 / 커서 광원·SCROLL 힌트 없음)
               Projects(목록 — 게이지 레일·호버·Flip 진입 / 행 진입 연출 없음)
               ProjectDetail.tsx(상세 — 상단 복귀(absolute)+메타·제목·개요 한 진입+본문 8열/스택·링크 4열)
               Contact.tsx(리빌 드리프트+이메일 SplitText+마그네틱 COPY 버튼)
               AccentLink.tsx(메타 링크 + DrawSVG 밑줄 — Contact·상세 공용, wireUnderlines 동봉)
               ProjectImage.tsx(대표 이미지 프레임 — 목록·상세 공용, Flip 전제)
               SmoothScroll.tsx(스무더 기동, 렌더 결과 없음)
               Preloader.tsx(진행률·커튼·잠금, wrapper 바깥 z-50)
               Cursor.tsx(커스텀 커서 — accent 도트 ↔ FaArrowCircleRight, layout 마운트 z-60)
               ui/button.tsx(cva — accent/outline/bare × md/sm/none)
               ui/badge.tsx(cva — 데이터 표식, variant는 §13.8이 정한 하나뿐)
  data/        profile.ts, projects.ts (링크 3곳·썸네일 2장만 자리표시자, 나머지는 실데이터)
               projects.test.ts(슬러그 유일성·썸네일 실재·링크 URL)
  lib/         gsap.ts(플러그인 등록 + 모션 상수 + MQ 3분기·finePointer·canHover 쿼리)
               handoff.ts(프리로더 → Hero 타임라인 인계)
               flip-route.ts(목록 → 상세 Flip 클론 전환, body 직속 z-30)
               og.ts(OG 카드 전용 색·치수 — hex가 사는 유일한 JS 모듈)
               utils.ts(cn() — extendTailwindMerge로 커스텀 토큰 그룹 학습)
               utils.test.ts(cn() 토큰 병합 — 실제로 깨졌던 조합만)
public/projects/placeholder.webp
docs/          history.md(작업 기록)
```

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
