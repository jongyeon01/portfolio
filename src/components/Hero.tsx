"use client";

import { useRef, type CSSProperties, type MouseEvent } from "react";
import { FiArrowDown } from "react-icons/fi";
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
import { registerHeroIntro, notifyHeroPinned } from "@/lib/handoff";
import { buttonVariants } from "@/components/ui/button";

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
 * 관통(pin+scrub)은 진입이 끝난 뒤에 만든다 — 진입 중에 걸면 스크럽이
 * 날아가는 chars의 중간값을 시작값으로 굳힌다.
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

        const inner = el.querySelector<HTMLElement>("#hero-inner")!;
        const headline = el.querySelector<HTMLElement>("#hero-headline")!;
        const roleEl = el.querySelector<HTMLElement>("#hero-role")!;
        const hintEl = el.querySelector<HTMLElement>("#hero-hint")!;
        const subEl = el.querySelector<HTMLElement>("#hero-sub")!;

        let split: SplitText | undefined;
        let intro: GSAPTimeline | undefined;
        let exit: GSAPTimeline | undefined;
        let hint: GSAPTween | undefined;
        let cancelled = false;

        // 진입이 끝난 뒤 — 힌트 왕복과 관통을 건다
        function buildExit() {
          if (cancelled || !split) return;

          // 마스크는 진입(yPercent 110→0) 전용이다. 관통까지 남겨두면
          // 위로 날아가는 chars를 잘라 §6.1의 '흩어짐'을 가리고, 그 직사각형
          // 단면이 accent 글로우의 입력이 되어 사각 그림자를 만든다(실측).
          // split.revert()가 래퍼째 걷어내므로 되돌릴 필요는 없다
          gsap.set(split.masks, { overflow: "visible" });

          hint = gsap.to(hintEl, {
            y: 6,
            duration: DUR.hero,
            ease: EASE.swift,
            repeat: -1,
            yoyo: true,
          });

          // 사라지는 게 아니라 관통해 들어간다 — scrub이라 속도는 사용자 것이다
          exit = gsap
            .timeline({
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: "+=120%",
                pin: true,
                scrub: true,
                // 이 핀이 뒤 섹션의 좌표를 통째로 밀어낸다. refresh는 모든 핀을
                // 되돌린 상태에서 측정하므로, 우선순위를 주지 않으면 Projects가
                // 핀 없는 문서를 재고 좌표가 120vh 어긋난 채 굳는다(실측)
                refreshPriority: 1,
              },
            })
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

          // 이 핀이 문서를 120vh 늘린다. 먼저 만들어진 트리거(Projects)는
          // 그만큼 낡은 좌표를 들고 있으므로 다시 재운다 — 데스크톱은 Contact의
          // ResizeObserver가 우연히 겸했지만 터치 분기엔 그게 없어 목록 게이지가
          // 처음부터 100%로 굳었다(실측 1024 coarse: 트리거 start 768, 실제 1690).
          // 여기는 onComplete 안이라 티커가 도는 중이다 — 같은 프레임에 부르면
          // 핀 스페이서가 아직 레이아웃에 반영되지 않아 같은 값이 다시 나온다
          // refresh까지 끝난 '뒤'에 신호한다 — 프리로더가 이 신호로 스크롤을
          // 여는데, 좌표가 확정되기 전에 열면 막으려던 튐이 그대로 남는다(P30)
          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            notifyHeroPinned();
          });
        }

        // 웹폰트가 정착한 뒤에 쪼갠다 — 폴백 폰트로 재면 줄바꿈이 어긋난다(K6).
        // fonts.ready는 프리로더의 진행률 항목이기도 해서 정상 경로에서는
        // 커튼이 걷히기 전에 끝난다
        document.fonts.ready.then(() => {
          if (cancelled) return;

          split = SplitText.create(headline, { type: "lines,chars", mask: "lines" });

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
                scrambleText: { text: profile.role, chars: "XO01" },
                duration: DUR.hero,
                ease: "none",
              },
              "<",
            )
            // 서브 → 힌트 순으로 헤드라인 시차가 끝나갈 무렵 들어온다.
            // 같이 들어오면 디스플레이와 경쟁한다.
            // from이 아니라 fromTo인 이유: from은 현재값을 목적지로 기록해
            // 앞선 트윈이 남긴 상태 위에 붙으면 조용히 0→0이 된다(실측)
            .fromTo(
              [subEl, hintEl],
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

          registerHeroIntro(intro);
        });

        return () => {
          cancelled = true;
          stopCursor?.();
          registerHeroIntro(null);
          exit?.scrollTrigger?.kill();
          exit?.kill();
          intro?.kill();
          hint?.kill();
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
      {/* gap을 두지 않는다 — justify-between이 이미 분배하고, 명시 gap은
          최소값으로만 작동해 짧은 뷰포트(≤900)에서 Hero를 1화면 밖으로 밀어낸다 */}
      <div
        id="hero-inner"
        className="flex min-h-dvh flex-col justify-between px-gutter pt-section pb-section-end text-center"
      >
        {/* 진입에서 ScrambleText가 이 문자열로 정착한다 */}
        <p id="hero-role" className="font-mono text-meta uppercase text-text-muted">
          {profile.role}
        </p>

        {/* 스테이트먼트 묶음 — 서브는 헤드라인에 붙는다(§13.5 P18).
            간격 40px은 §13.5 간격 스케일 값 */}
        <div className="flex flex-col gap-10">
          {/* 줄마다 글자 수(--fit-ch)와 실측 평균 글자폭(--display-char-width)을
              넘겨 세 줄이 **같은 폭**으로 서게 한다(§13.4). 글자 수만으로 재면
              글자마다 폭이 달라 어긋난다 — 영문 시절 799/1051/1087px였다.
              채움(--display-fill)이 폭에 따라 갈리는 건 **세로 예산** 때문이다:
              한글 3줄은 라틴보다 훨씬 높아, 1440×900에서 0.85면 헤드라인이
              525px가 되어 role 라벨과 SCROLL 힌트를 깔고 앉는다(실측 겹침).
              0.44면 331px로 내려와 위아래 55px씩 남는다. 좁은 화면은 3줄이
              작아 세로가 남으므로 0.85 그대로 — 0.44면 폭의 37%만 쓴다.
              **기준 높이는 900이 아니라 720이다.** 앵커 버튼이 83px을 먹어
              1280×720에서 0.48은 예산을 정확히 0으로 만든다(실측 heroH 720 =
              vh 720, role 바로 밑에 헤드라인이 붙는다). 0.44라야 13px 남는다.
              accent 그라디언트는 정확히 한 줄(§13.8) */}
          <h1
            id="hero-headline"
            className="font-display-kr text-display-hero font-normal [--display-fill:0.85] lg:[--display-fill:0.44]"
          >
            {statement.map((line) => (
              <span
                key={line.text}
                style={
                  {
                    "--fit-ch": line.text.length,
                    "--display-char-width": line.charWidth,
                  } as CSSProperties
                }
                className={`block text-fit-display ${line.accent ? "text-gradient-accent" : ""}`}
              >
                {line.text}
              </span>
            ))}
          </h1>
          {/* 중앙 축(§13.5 P18). lg 이상에서만 한 줄 — 그 아래는 문구가
              물리적으로 안 들어가 잘린다(P19, 375 예산 26자). 폭 판정이라
              포인터와 무관하므로 브레이크포인트가 맞는 도구다 */}
          <p
            id="hero-sub"
            className="max-w-[52ch] self-center text-pretty text-center text-lead text-text-muted lg:max-w-none lg:whitespace-nowrap"
          >
            {profile.intro}
          </p>

          {/* 두 목적지로 바로 가는 앵커(§13.9). href를 그대로 남겨 JS가 죽어도
              동작하고, jump()가 스무더 유무에 따라 가로챈다.
              <a>라서 Button 컴포넌트가 아니라 buttonVariants()를 className에
              건다(shadcn 링크 규약) — 규격·상태는 전부 그쪽이 갖는다.
              accent는 한 자리만 쓴다: PROJECT가 틴트, CONTACT는 헤어라인(§13.8) */}
          <div className="flex flex-wrap justify-center gap-4">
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

        {/* 힌트만 중앙 — 좌측 축은 콘텐츠 전용이다(§13.5 P18).
            self-center라 절대 배치 없이 흐름 안에서 가운데 온다 */}
        <span
          id="hero-hint"
          className="flex shrink-0 self-center items-center gap-2 font-mono text-meta uppercase text-text-muted"
        >
          SCROLL
          <FiArrowDown aria-hidden />
        </span>
      </div>
    </section>
  );
}
