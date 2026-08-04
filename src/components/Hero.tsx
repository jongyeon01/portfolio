"use client";

import { useRef, type CSSProperties } from "react";
import { FiArrowDown } from "react-icons/fi";
import { gsap, useGSAP, SplitText, MQ, DUR, EASE, STAGGER } from "@/lib/gsap";
import { profile, statement } from "@/data/profile";
import { registerHeroIntro } from "@/lib/handoff";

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
        const bottomRow = el.querySelector<HTMLElement>("#hero-bottom")!;

        let split: SplitText | undefined;
        let intro: GSAPTimeline | undefined;
        let exit: GSAPTimeline | undefined;
        let hint: GSAPTween | undefined;
        let cancelled = false;

        // 진입이 끝난 뒤 — 힌트 왕복과 관통을 건다
        function buildExit() {
          if (cancelled || !split) return;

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
              },
            })
            .to(split.chars, {
              yPercent: () => gsap.utils.random(-320, -140),
              autoAlpha: 0,
              ease: "none",
              stagger: { amount: STAGGER.scatter, from: "random" },
            })
            .to(inner, { scale: 1.35, autoAlpha: 0, ease: "none" }, "<");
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
            // 하단 행(서브 + 힌트)은 헤드라인 시차가 끝나갈 무렵 들어온다.
            // 같이 들어오면 디스플레이와 경쟁하고, 한 flex 행이라 함께 움직여야 한다.
            // from이 아니라 fromTo인 이유: from은 현재값을 목적지로 기록해
            // 앞선 트윈이 남긴 상태 위에 붙으면 조용히 0→0이 된다(실측)
            .fromTo(
              bottomRow,
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0, duration: DUR.base, ease: EASE.settle },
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
      <div
        id="hero-inner"
        className="flex min-h-dvh flex-col justify-between gap-24 px-gutter py-section"
      >
        {/* 진입에서 ScrambleText가 이 문자열로 정착한다 */}
        <p id="hero-role" className="font-mono text-meta uppercase text-text-muted">
          {profile.role}
        </p>

        {/* 줄마다 글자 수를 넘겨 각 줄이 거터를 정확히 채운다(§13.4).
            accent 그라디언트는 정확히 한 단어(§13.8) */}
        <h1 id="hero-headline" className="font-display text-display-hero uppercase">
          {statement.map((line) => (
            <span
              key={line.text}
              style={{ "--fit-ch": line.text.length } as CSSProperties}
              className={`block text-fit-display ${line.accent ? "text-gradient-accent glow-accent" : ""}`}
            >
              {line.text}
            </span>
          ))}
        </h1>

        {/* Hero 서브 + 스크롤 힌트 — 한 행이라 등장도 함께(§6.1 하단 행) */}
        <div
          id="hero-bottom"
          className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between"
        >
          <p className="max-w-[52ch] text-lead text-text-muted">{profile.intro}</p>
          <span
            id="hero-hint"
            className="flex shrink-0 items-center gap-2 font-mono text-meta uppercase text-text-muted"
          >
            SCROLL
            <FiArrowDown aria-hidden />
          </span>
        </div>
      </div>
    </section>
  );
}
