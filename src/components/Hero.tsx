"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import {
  gsap,
  useGSAP,
  SplitText,
  ScrollTrigger,
  ScrollSmoother,
  MQ,
  DUR,
  EASE,
  STAGGER,
} from "@/lib/gsap";
import { profile, statement } from "@/data/profile";
import { projects } from "@/data/projects";
import { registerHeroIntro } from "@/lib/handoff";
import { buttonVariants } from "@/components/ui/button";

// ScrambleText가 정착할 문자열과 마크업이 **같은 상수**여야 한다 —
// 갈라 두면 스크램블이 끝난 뒤 다른 문자열로 굳는다
const roleLine = `${profile.nameKo} — ${profile.role}`;

// 하단 메타에 세울 스택 — projects에서 유도한다. 손으로 적으면 프로젝트를
// 추가·수정할 때 조용히 어긋난다. Set으로 중복을 걷되 등장 순서는 지킨다
const stack = [...new Set(projects.flatMap((project) => project.stack))];

/**
 * role 라벨 양옆 장식 라인 — DrawSVG 전용이라 직접 작성한 SVG다(아이콘은
 * react-icons 규칙의 예외 조항).
 *
 * `non-scaling-stroke`를 붙이면 안 된다: `preserveAspectRatio="none"`이라
 * 스케일이 비균등한데(가로선은 늘 그렇다) 브라우저가 대시 길이를 세로
 * 스케일로 나눠 패턴이 타일링되고 막대가 여러 조각으로 끊긴다(프리로더
 * 진행 라인에서 실측한 함정).
 * `strokeWidth`는 px가 아니라 **사용자 단위**다 — viewBox 높이 1이 렌더
 * 높이 1px(`h-px`)에 대응해 1이 곧 1px이다.
 *
 * CSS 기본은 실선이다. 초기값을 여기서 `gsap.set`으로 감추면 하이드레이션
 * 이전과 GSAP이 아예 안 도는 reduced 분기에서 선이 영영 안 보인다 —
 * 감추는 일은 진입 타임라인의 `fromTo`가 그 안에서만 한다.
 */
function RoleLine({ side }: { side: "left" | "right" }) {
  return (
    <svg
      data-role-line={side}
      className="h-px flex-1 stroke-accent"
      viewBox="0 0 100 1"
      preserveAspectRatio="none"
      aria-hidden
    >
      <line x1="0" y1="0.5" x2="100" y2="0.5" strokeWidth="1" />
    </svg>
  );
}

/**
 * Hero 앵커 버튼의 스크롤(§6.1). href는 마크업에 남겨 JS 없이도 동작하게 두고,
 * 여기서는 가로채서 직접 옮긴다 — ScrollSmoother가 body.style.height를 잡는
 * 순간 **네이티브 해시 앵커가 죽는다**(역방향 Flip에서 실측: 해시가 있어도
 * scrollTop 0). 스무더가 없으면(모바일·reduced) 네이티브 스크롤이 맞다.
 */
function jump(event: MouseEvent<HTMLAnchorElement>, target: string) {
  // 중클릭·modifier는 브라우저에 넘긴다 — 먼저 preventDefault 하면
  // 새 탭 열기가 같은 탭 이동으로 퇴화한다
  if (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  event.preventDefault();

  // Contact는 데스크톱에서 wrapper 바깥 fixed라 **문서 좌표가 없다**(§5.3).
  // 커튼이 다 걷힌 지점 = 문서 끝이 곧 목적지다. 모바일은 흐름상 마지막
  // 요소라 어차피 같은 값이 나온다
  const toEnd = target === "#contact";
  const smoother = ScrollSmoother.get();

  if (smoother) {
    smoother.scrollTo(toEnd ? ScrollTrigger.maxScroll(window) : target, true);
    return;
  }

  const el = document.querySelector<HTMLElement>(target);
  const top = toEnd
    ? ScrollTrigger.maxScroll(window)
    : (el?.getBoundingClientRect().top ?? 0) + window.scrollY;
  // reduced는 즉시 이동 — CSS의 scroll-behavior:auto는 이 인자를 못 덮는다
  window.scrollTo({
    top,
    behavior: window.matchMedia(MQ.reduced).matches ? "auto" : "smooth",
  });
}

/**
 * Hero (§6.1) — 풀뷰포트, 타이포그래피 전용(이미지 없음).
 * 등장 트리거는 마운트가 아니라 프리로더 퇴장이다. 타임라인을 paused로
 * 만들어 handoff에 등록하고, 프리로더가 커튼 도중에 재생시킨다.
 * 관통은 핀과 스크럽을 **떼어서** 건다(P30). 핀은 폰트 정착 직후 즉시 —
 * 문서 높이(+120vh)를 처음부터 확정해야 스크롤이 흘러도 좌표가 재해석되지
 * 않는다. 스크럽만 진입 뒤로 미룬다 — 진입 중에 걸면 날아가는 chars의
 * 중간값을 시작값으로 굳히기 때문이다. 진입 도중 스크롤이 들어오면
 * takeOver()가 진입을 즉시 끝내고 스크럽에 넘긴다.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        const el = root.current;
        if (!el) return;

        // 커서 추적 광원 — .tsx는 좌표만 넘기고 색은 globals.css가 갖는다.
        // 단위 없는 숫자로 보내고 CSS가 calc()로 px를 붙인다(quickTo는 단위를 모른다)
        let stopCursor: (() => void) | undefined;
        if (ctx.conditions?.finePointer && !ctx.conditions?.reduced) {
          const setX = gsap.quickTo(document.documentElement, "--mx", {
            duration: DUR.base,
            ease: EASE.swift,
          });
          const setY = gsap.quickTo(document.documentElement, "--my", {
            duration: DUR.base,
            ease: EASE.swift,
          });
          const move = (e: PointerEvent) => {
            setX(e.clientX);
            setY(e.clientY);
          };
          window.addEventListener("pointermove", move);
          stopCursor = () => window.removeEventListener("pointermove", move);
        }

        // reduced — 마크업이 이미 최종 상태다. 인계도 등록하지 않는다
        if (ctx.conditions?.reduced) return stopCursor;

        // 마크업에서 id가 사라지면 여기서 멈춘다. `!`로 단언하면 컴파일은
        // 통과하고 null에 트윈이 걸려 Hero가 통째로 죽는다 — 연출만 건너뛰고
        // 페이지는 살려 두는 쪽이 안전하다(진입 인계는 아래에서 해제한다)
        const q = <T extends HTMLElement>(id: string) => el.querySelector<T>(id);
        const inner = q("#hero-inner");
        const headline = q("#hero-headline");
        const roleEl = q("#hero-role");
        // 장식이라 없어도 Hero는 살아야 한다 — 아래 필수 가드에 넣지 않고
        // 진입 타임라인에서 둘 다 있을 때만 트윈을 얹는다.
        // q()는 HTMLElement로 제약돼 있어 SVG는 따로 잡는다
        const [lineL, lineR] = el.querySelectorAll<SVGLineElement>(
          "[data-role-line] line",
        );
        const subEl = q("#hero-sub");
        const ctaEl = q("#hero-cta");
        const stackEl = q("#hero-stack");
        // 등록을 건너뛰어도 프리로더는 멈추지 않는다 — releaseHeroIntro는
        // intro가 null이면 그냥 빠져나온다(handoff.ts:37)
        if (!inner || !headline || !roleEl || !subEl || !ctaEl || !stackEl) {
          return stopCursor;
        }

        let split: SplitText | undefined;
        let intro: GSAPTimeline | undefined;
        let exit: GSAPTimeline | undefined;
        let pin: ScrollTrigger | undefined;
        let cancelled = false;

        // 진입이 끝났거나(정상) 진입 도중 스크롤이 들어왔을 때(인계) 관통을 건다.
        // 두 경로가 다 지나므로 멱등이어야 한다 — exit이 이미 있으면 즉시 반환
        function buildExit() {
          if (cancelled || exit || !split) return;

          // 마스크는 진입(yPercent 110→0) 전용이다. 관통까지 남겨두면
          // 위로 날아가는 chars를 잘라 §6.1의 '흩어짐'을 가리고, 그 직사각형
          // 단면이 accent 글로우의 입력이 되어 사각 그림자를 만든다(실측).
          // split.revert()가 래퍼째 걷어내므로 되돌릴 필요는 없다
          gsap.set(split.masks, { overflow: "visible" });

          // 사라지는 게 아니라 관통해 들어간다 — scrub이라 속도는 사용자 것이다.
          // **핀은 여기 없다(P30).** 핀은 위에서 이미 세웠다 — 핀이 문서를
          // 120vh 늘리는데 그게 늦게 서면 그 사이 스크롤이 핀 없는 좌표로 흐르다가
          // 핀이 서는 순간 스크럽 진행률로 재해석돼 글자가 위로 튄다.
          // 같은 trigger·start·end에 ScrollTrigger 둘을 거는 건 정상이다 —
          // 핀과 스크럽은 서로 독립이다
          // ScrollTrigger를 새로 만들지 않고 **핀의 진행률로 직접 돌린다**.
          // 같은 요소에 두 번째 트리거를 걸면 `top top`이 영영 안 걸린다 —
          // 핀이 이미 요소를 화면 top에 붙박아 두기 때문이다(실측: scale 1 고정).
          // paused 타임라인 + progress 대입은 scrub: true와 같다(지연 0)
          exit = gsap
            .timeline({ paused: true })
            // 두 트윈의 길이를 맞춘다 — scrub은 타임라인 전체를 핀 거리에
            // 매핑하는데, chars는 stagger만큼 길어지고(hero+scatter) inner가
            // 그보다 짧으면 화면이 핀 끝보다 먼저 비어 그 차이만큼 검정이 남는다
            // (실측: 기본값끼리는 0.5 대 0.8이라 핀 966px 중 362px이 빈 화면)
            .to(split.chars, {
              yPercent: () => gsap.utils.random(-320, -140),
              autoAlpha: 0,
              duration: DUR.hero,
              ease: "none",
              stagger: { amount: STAGGER.scatter, from: "random" },
            })
            .to(
              inner,
              {
                scale: 1.35,
                autoAlpha: 0,
                duration: DUR.hero + STAGGER.scatter,
                ease: "none",
              },
              "<",
            );

        }

        /**
         * 진입 도중에 스크롤이 들어오면 진입을 즉시 끝내고 스크럽에 넘긴다(P30).
         * 기다리면 그동안 쌓인 진행률이 스크럽 생성 순간 한 프레임에 반영돼
         * 글자가 튄다. progress(1)은 onComplete를 부르지 않으므로 직접 잇는다
         * (handoff.ts의 finish()와 같은 이유).
         */
        function takeOver() {
          if (cancelled || exit || !intro) return;
          intro.progress(1);
          buildExit();
        }

        // 웹폰트가 정착한 뒤에 쪼갠다 — 폴백 폰트로 재면 줄바꿈이 어긋난다(K6).
        // fonts.ready는 프리로더의 진행률 항목이기도 해서 정상 경로에서는
        // 커튼이 걷히기 전에 끝난다
        document.fonts.ready.then(() => {
          if (cancelled) return;

          split = SplitText.create(headline, { type: "lines,chars", mask: "lines" });

          // 마스크 박스는 line box(= font-size × 0.85)라 **글자보다 낮다**.
          // 그래서 진입 내내 글리프 윗부분이 잘린 채 서 있다가, buildExit이
          // overflow를 풀면 그제야 튀어나온다(사용자 제보).
          // canvas 실측(1440): font 139.06 / line box 118.20 / 잉크 top −6.1px
          // = 글자 크기의 4.4%. 클립 박스를 **위로만** 넓혀 여유를 준다 —
          // 아래 경계는 그대로라 chars가 아래에서 올라오는 마스킹은 살아 있고,
          // 음수 마진이 넓힌 만큼 되돌려 레이아웃은 그대로다.
          // em은 h1이 아니라 **줄**의 크기를 따라야 하는데 마스크는 h1의
          // font-size를 물려받는다 — lg 미만(--display-fill 0.85) 분기에서는
          // 줄이 h1보다 1.4배 커서 0.08em으로는 모자랐다(500px 실측 여유 0.6px,
          // 반올림 한 번에 잘릴 값). 최악 조합(공백 낀 2번째 줄, 잉크 0.069em)에
          // 1.4배를 곱한 0.096em이 하한이라 0.12em으로 올린다
          gsap.set(split.masks, { paddingTop: "0.12em", marginTop: "-0.12em" });

          // 핀은 진입을 기다리지 않는다(P30). 핀이 문서를 120vh 늘리므로,
          // 늦게 서면 프리로더가 스크롤을 연 뒤 핀이 설 때까지 좌표가 확정되지
          // 않는다(실측 구멍 666ms) — 그 사이 스크롤은 핀 없는 문서를 타고
          // 흐르다가 핀이 서는 순간 스크럽 진행률로 재해석돼 글자가 위로 튄다.
          // 스크럽만 진입 뒤로 미룬다 — 그건 '중간값이 시작값으로 굳는' 별개 문제다
          pin = ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "+=120%",
            pin: true,
            // 이 핀이 뒤 섹션의 좌표를 통째로 밀어낸다. refresh는 모든 핀을
            // 되돌린 상태에서 측정하므로, 우선순위를 주지 않으면 Projects가
            // 핀 없는 문서를 재고 좌표가 120vh 어긋난 채 굳는다(실측)
            refreshPriority: 1,
            onUpdate: (self) => {
              takeOver();
              exit?.progress(self.progress);
            },
          });

          // 같은 프레임에 부르면 핀 스페이서가 아직 레이아웃에 반영되지 않아
          // 같은 값이 다시 나온다. 데스크톱은 Contact의 ResizeObserver가 우연히
          // 겸했지만 터치 분기엔 그게 없어 목록 게이지가 100%로 굳었다(실측)
          requestAnimationFrame(() => ScrollTrigger.refresh());

          intro = gsap
            .timeline({ paused: true, onComplete: buildExit })
            .from(split.chars, {
              yPercent: 110,
              duration: DUR.hero,
              ease: EASE.settle,
              stagger: STAGGER.char,
            })
            .to(
              roleEl,
              {
                scrambleText: { text: roleLine, chars: "XO01" },
                duration: DUR.hero,
                ease: "none",
              },
              "<",
            )
            // 서브 → CTA 순으로 헤드라인 시차가 끝나갈 무렵 들어온다.
            // 같이 들어오면 디스플레이와 경쟁한다.
            // from이 아니라 fromTo인 이유: from은 현재값을 목적지로 기록해
            // 앞선 트윈이 남긴 상태 위에 붙으면 조용히 0→0이 된다(실측)
            .fromTo(
              [subEl, ctaEl, stackEl],
              { autoAlpha: 0, y: 16 },
              {
                autoAlpha: 1,
                y: 0,
                duration: DUR.base,
                ease: EASE.settle,
                stagger: STAGGER.row,
              },
              `-=${DUR.base}`,
            );

          // 장식 라인은 role 스크램블과 같은 시점(0)에 **가운데에서 바깥으로**
          // 그어진다. 체이닝 밖에 두는 건 조건부라서다 — 절대 위치 0을 주면
          // "<"와 같은 자리에 붙는다.
          // 왼쪽은 끝(100%)에서 시작해 0%까지 되감고, 오른쪽은 0%에서 100%로
          // 뻗는다. 그래서 둘이 텍스트에서 멀어지는 한 동작으로 읽힌다.
          // set이 아니라 fromTo인 이유는 RoleLine 주석 참조 — 초기값이 트윈
          // 안에만 있어야 GSAP이 안 도는 분기에서 선이 남는다
          if (lineL && lineR) {
            const draw = { duration: DUR.hero, ease: EASE.settle };
            intro.fromTo(lineL, { drawSVG: "100% 100%" }, { drawSVG: "0% 100%", ...draw }, 0);
            intro.fromTo(lineR, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", ...draw }, 0);
          }

          registerHeroIntro(intro);
        });

        return () => {
          cancelled = true;
          stopCursor?.();
          registerHeroIntro(null);
          pin?.kill();
          exit?.scrollTrigger?.kill();
          exit?.kill();
          intro?.kill();
          split?.revert();
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="hero" ref={root} className="min-h-dvh">
      {/* 관통에서 scale·opacity가 걸리는 대상. 핀은 바깥 section이 받는다 —
          핀과 스케일이 같은 요소에 겹치면 transform이 서로를 덮어쓴다 */}
      {/* 남는 세로는 my-auto가 묶음 바깥으로 몬다 — 텍스트 3종(role·헤드라인·
          서브)은 20px 등간격을 지키고 CTA만 40px 아래에 남는다.
          SCROLL 힌트는 두지 않는다: 바로 위 CTA 두 개와 역할이 겹치고(둘 다
          "아래로 가라"), 힌트가 차지하던 세로가 1280×720의 예산을 잡아먹었다 */}
      <div
        id="hero-inner"
        className="mx-auto flex min-h-dvh max-w-content flex-col px-gutter py-10"
      >
        {/* 상단 헤어라인 — 이름·역할이 왼쪽에 서고 선이 남는 폭을 채운다.
            중앙 배지였던 것을 화면 맨 위로 올렸다: 좌측 축으로 통일하면서
            비어 있던 상단 모서리를 정보로 채운다(레퍼런스 상단 바와 같은 역할).
            진입에서 ScrambleText가 이 문자열로 정착하므로 텍스트를 **직접 담는
            요소**가 #hero-role이어야 한다(래퍼에 id를 옮기면 스크램블이 선까지
            통째로 갈아치운다). 텍스트에 shrink-0을 줘 선이 먼저 양보한다 */}
        <div className="flex items-center gap-4">
          <p
            id="hero-role"
            className="shrink-0 font-mono text-meta uppercase text-accent"
          >
            {roleLine}
          </p>
          <RoleLine side="right" />
          {/* 우측 끝 표식 — 선이 전폭을 잡고 이 라벨이 오른쪽 모서리를 마감한다.
              이메일을 두었다가 뺐다: 연락처는 Contact가 목적지라 상단에 또 두면
              같은 행동을 두 곳에서 부르고, 첫 화면 맨 위에는 "이게 무엇인지"가
              맞다. 링크가 아니라 문구라 hover·active 상태도 두지 않는다.
              색은 왼쪽 이름표와 같은 accent 원색이다 — 헤어라인 하나로 이어진
              한 줄이라 양 끝이 같은 색이어야 한 덩어리로 읽힌다.
              sm 미만에서는 숨긴다 — 375에서 이름·역할과 나란히 서면 선이
              사라지고 두 문자열이 맞붙는다 */}
          <p className="hidden shrink-0 font-mono text-meta uppercase text-accent sm:block">
            PORTFOLIO
          </p>
        </div>

        {/* 스테이트먼트 묶음 — 남는 세로는 my-auto가 이 묶음 바깥으로 몬다.
            간격은 40 → 64px로 넓혔다(간격은 여유롭게, 여백은 줄인다) */}
        <div className="my-auto flex flex-col gap-16">
          {/* 헤드라인과 서브는 한 덩어리다. 20 → 32px — role이 상단 바로
              빠져나가 이 묶음이 둘로 줄었으므로 그만큼 벌려도 뭉치지 않는다 */}
          <div className="flex flex-col gap-8">
            {/* 줄마다 글자 수(--fit-ch)와 실측 평균 글자폭(--display-char-width)을
                넘겨 세 줄이 **같은 폭**으로 서게 한다(§13.4). 글자 수만으로 재면
                글자마다 폭이 달라 어긋난다 — 영문 시절 799/1051/1087px였다.
                채움(--display-fill)이 폭에 따라 갈리는 건 **세로 예산** 때문이다:
                한글 3줄은 라틴보다 훨씬 높아, 1440×900에서 0.85면 헤드라인이
                525px가 되어 role 라벨과 SCROLL 힌트를 깔고 앉는다(실측 겹침).
                0.44면 331px로 내려온다. 좁은 화면은 3줄이 작아 세로가 남으므로
                0.85 그대로 — 0.44면 폭의 37%만 쓴다.
                accent 줄은 그라디언트가 아니라 포인트 컬러 단색이다(§13.8).
                예전 램프는 accent보다 밝은 색을 양 끝에 둬 흰 줄보다 튀었고,
                그 그라디언트를 글자로 오려내던 background-clip:text가
                P32(윗면 잘림)의 원인이었다 — 단색은 color로 칠해져 그 경로를
                아예 타지 않는다. 글로우만 globals.css가 따로 얹는다.
                **기준 높이는 900이 아니라 720이다.** 앵커 버튼이 83px을 먹어
                1280×720에서 0.48은 예산을 정확히 0으로 만든다(실측 heroH 720 =
                vh 720, role 바로 밑에 헤드라인이 붙는다). 0.44라야 남는다.
                accent는 정확히 한 줄에만 걸린다(§13.8) */}
            <h1
              id="hero-headline"
              className="font-display-kr text-display-hero font-normal [--display-fill:0.85] lg:[--display-fill:0.75]"
            >
              {statement.map((line, i) => (
                <span
                  key={line.text}
                  style={
                    {
                      "--fit-ch": line.text.length,
                      "--display-char-width": line.charWidth,
                    } as CSSProperties
                  }
                  className={`-ml-[0.06em] block text-fit-display ${line.accent ? "text-accent" : ""} ${
                    // 잉크 기준 트림 — 바깥 두 모서리만 깎는다. line-height 0.85의
                    // line box와 실제 잉크가 어긋나 있어(canvas 실측: 위로 0.047em
                    // 넘치고, 아래로는 디센더가 없는 한글이라 0.137em이 빈 공간)
                    // 레이아웃 gap이 8px여도 눈에는 위 2.2px / 아래 25px로 보였다.
                    // 행간을 키우는 건 해법이 아니다 — half-leading이 위아래에
                    // 똑같이 붙어 두 gap이 나란히 커질 뿐 차이는 그대로다(실측 22.8px).
                    // em은 **그 줄의** font-size 기준이라 줄마다 크기가 다른
                    // .text-fit-display에 직접 걸어야 맞는다(h1은 크기가 다르다).
                    // 줄 사이는 건드리지 않는다 — 그 밀착이 디스플레이 인상이다
                    i === 0 ? "mt-[0.047em]" : ""
                  } ${
                    // 0.137em이 아니라 0.13em — 진입 중 마스크가 overflow:clip일 때
                    // 딱 잉크 경계까지 깎으면 서브픽셀에 마지막 줄 밑동이 스친다
                    i === statement.length - 1 ? "mb-[-0.13em]" : ""
                  }`}
                >
                  {line.text}
                </span>
              ))}
            </h1>
            {/* 좌측 축. 한 줄로 늘리지 않는다 — 헤드라인이 커진 만큼 서브가
                전폭으로 뻗으면 두 덩어리가 같은 무게로 다툰다. 읽는 문장은
                52ch에서 끊는 편이 낫다(§4.1 measure) */}
            <p
              id="hero-sub"
              className="max-w-[52ch] text-pretty text-lead text-text-muted lg:max-w-[68ch]"
            >
              {profile.intro}
            </p>
          </div>

          {/* 두 목적지로 바로 가는 앵커(§13.9). href를 그대로 남겨 JS가 죽어도
              동작하고, jump()가 스무더 유무에 따라 가로챈다.
              <a>라서 Button 컴포넌트가 아니라 buttonVariants()를 className에
              건다(shadcn 링크 규약) — 규격·상태는 전부 그쪽이 갖는다.
              accent는 한 자리만 쓴다: PROJECT가 틴트, CONTACT는 헤어라인(§13.8) */}
          {/* 진입에서 서브와 같은 fromTo에 묶인다 — 안 묶으면 이 묶음만
              마크업 그대로라 커튼이 걷히는 순간 버튼이 먼저 떠 있다 */}
          <div id="hero-cta" className="flex flex-wrap gap-4">
            <a
              href="#work"
              onClick={(event) => jump(event, "#work")}
              className={buttonVariants()}
            >
              PROJECT
            </a>
            <a
              href="#contact"
              onClick={(event) => jump(event, "#contact")}
              className={buttonVariants({ variant: "outline" })}
            >
              CONTACT
            </a>
          </div>
        </div>

        {/* 하단 메타 — 비어 있던 아래쪽 모서리를 정보로 채운다. 새로 지어낸
            문구가 아니라 projects의 stack을 모은 값이라 프로젝트를 고치면 따라
            바뀐다. STACK 라벨을 붙이는 이유: 이름만 늘어놓으면 무엇의 목록인지
            읽는 사람이 추측해야 한다 */}
        <div
          id="hero-stack"
          className="flex flex-wrap items-baseline gap-x-6 gap-y-2 font-mono text-meta uppercase"
        >
          <span className="shrink-0 text-text-muted/70">STACK</span>
          {/* 전폭 분산(justify-between)을 시도했다가 되돌렸다 — 4개가 화면 끝까지
              밀려 한 목록이 아니라 서로 무관한 항목처럼 읽혔다. 같은 종류의
              나열은 붙여 두는 편이 맞다 */}
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-text-muted">
            {stack.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
