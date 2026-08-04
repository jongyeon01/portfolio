"use client";

import { useRef } from "react";
import {
  gsap,
  useGSAP,
  ScrollSmoother,
  ScrollTrigger,
  SplitText,
  DUR,
  EASE,
  STAGGER,
} from "@/lib/gsap";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { releaseHeroIntro } from "@/lib/handoff";

/**
 * Preloader (§6.0) — 메인 page.tsx 전용, ScrollSmoother wrapper 바깥.
 * 진행률은 실제 에셋 로딩값이다. 가짜 타이머로 굴리면 빠른 회선에서 불필요한
 * 대기가, 느린 회선에서 100% 도달 후 빈 화면이 남는다.
 * 마크업은 서버에서 나오고 초기 표시는 CSS가 준다 — JS를 기다리면 Hero가
 * 한 프레임 새어 나온다(K14).
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      const labelEl = el.querySelector<HTMLElement>("#preloader-label")!;
      const countEl = el.querySelector<HTMLElement>("#preloader-count")!;
      const lineEl = el.querySelector<SVGLineElement>("#preloader-line line")!;
      const wrapper = document.querySelector<HTMLElement>("#smooth-wrapper");

      // 새로고침·뒤로가기의 스크롤 복원이 남으면 Hero가 지나간 위치에서 재생된다
      history.scrollRestoration = "manual";

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 잠금 — 스무더는 isDesktop에서만 존재한다(P16).
      // 없는 분기는 네이티브 스크롤이라 body로 막는다(그 분기엔 스무더가
      // body.style.height를 잡지 않으므로 §6.0이 경고한 상호작용이 없다)
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.paused(true);
      else document.body.style.overflow = "hidden";
      wrapper?.setAttribute("inert", "");

      // 잠금 해제는 스크롤을 0으로 되돌린 '뒤' refresh 한다(K13)
      const unlock = () => {
        // Next 라우터가 하이드레이션 중 replaceState로 새 히스토리 항목을 만들면
        // 위에서 준 manual이 auto로 초기화된다(실측). 여기서 한 번 더 못 박는다
        history.scrollRestoration = "manual";
        if (smoother) {
          smoother.scrollTo(0, false);
          smoother.paused(false);
        } else {
          window.scrollTo(0, 0);
          document.body.style.overflow = "";
        }
        wrapper?.removeAttribute("inert");
        ScrollTrigger.refresh();
      };

      // 카운터와 진행 라인은 같은 값을 따른다. 실제 진행률은 즉시 뛰지만
      // 표시는 preloadFill에 걸쳐 뒤따라온다 — 빠른 회선에서 로딩이 0.3초에
      // 끝나도 숫자가 읽힌다. 재는 값은 그대로 실측이고 표시만 늦다.
      // overwrite로 앞선 트윈을 걷어내야 두 트윈이 같은 값을 놓고 다투지 않는다
      const shown = { value: 0 };
      const render = () => {
        countEl.textContent = String(Math.round(shown.value)).padStart(2, "0");
      };
      const paint = (ratio: number) => {
        const to = `0% ${ratio * 100}%`;
        if (reduced) {
          shown.value = ratio * 100;
          render();
          gsap.set(lineEl, { drawSVG: to });
          return;
        }
        gsap.to(shown, {
          value: ratio * 100,
          duration: DUR.preloadFill,
          ease: EASE.swift,
          overwrite: true,
          onUpdate: render,
        });
        gsap.to(lineEl, {
          drawSVG: to,
          duration: DUR.preloadFill,
          ease: EASE.swift,
          overwrite: true,
        });
      };

      gsap.set(lineEl, { drawSVG: "0% 0%" });

      if (!reduced) {
        const labelSplit = SplitText.create(labelEl, { type: "chars" });
        gsap.from(labelSplit.chars, {
          autoAlpha: 0,
          y: 12,
          duration: DUR.base,
          ease: EASE.settle,
          stagger: STAGGER.char,
        });
      }

      const started = performance.now();
      let exited = false;

      const exit = () => {
        if (exited) return;
        exited = true;
        hard.kill();

        // reduced — 커튼도 카운터 트윈도 없이 즉시 걷는다
        if (reduced) {
          gsap.set(el, { autoAlpha: 0, display: "none" });
          releaseHeroIntro();
          unlock();
          return;
        }

        const tl = gsap.timeline({ onComplete: unlock });

        // 덜 찬 카운터는 100까지 채운 뒤에 커튼을 시작한다.
        // preloadFill < preloadMin이라 정상 경로에서는 이미 100이고,
        // 여기 걸리는 건 강제 퇴장(K11)뿐이다
        if (shown.value < 100) {
          tl.to(shown, {
            value: 100,
            duration: DUR.base,
            ease: EASE.swift,
            overwrite: true,
            onUpdate: render,
          }).to(
            lineEl,
            {
              drawSVG: "0% 100%",
              duration: DUR.base,
              ease: EASE.swift,
              overwrite: true,
            },
            "<",
          );
        }

        tl.to([labelEl, countEl], {
          y: -40,
          autoAlpha: 0,
          duration: DUR.base,
          ease: EASE.swift,
        })
          .to(el, {
            clipPath: "inset(0 0 100% 0)",
            duration: DUR.hero,
            ease: EASE.settle,
          })
          // 커튼이 다 걷히기 전에 Hero를 깨워 이음매를 지운다
          .call(releaseHeroIntro, undefined, `-=${DUR.handoffOverlap}`)
          .set(el, { display: "none" });
      };

      // 로드가 아무리 빨라도 최소 노출은 지킨다
      const ready = () => {
        const elapsed = (performance.now() - started) / 1000;
        gsap.delayedCall(Math.max(0, DUR.preloadMin - elapsed), exit);
      };

      // 에셋이 영영 안 와도 반드시 퇴장한다(K11)
      const hard = gsap.delayedCall(DUR.preloadTimeout, exit);

      // 분모는 썸네일 URL 수 + 1(document.fonts.ready). 중복 URL은 브라우저가
      // 한 번만 받으므로 한 칸으로 센다
      const urls = [...new Set(projects.map((p) => p.thumbnail))];
      const total = urls.length + 1;
      let settled = 0;
      const bump = () => paint(++settled / total);

      const loads = urls.map((src) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve();
          img.onerror = () => reject(new Error(src));
          img.src = src;
        }).finally(bump),
      );

      // reject도 진행으로 센다 — 실패한 이미지가 카운터를 붙잡으면 안 된다(K11)
      Promise.allSettled([...loads, document.fonts.ready.finally(bump)]).then(ready);

      return () => {
        document.body.style.overflow = "";
        wrapper?.removeAttribute("inert");
      };
    },
    { scope: root },
  );

  return (
    <div id="preloader" ref={root}>
      <p id="preloader-label" className="font-mono text-meta uppercase text-text-muted">
        {profile.name} — {profile.role}
      </p>
      <span id="preloader-count" className="font-display" role="status" aria-live="polite">
        00
      </span>
      {/* DrawSVG 전용 장식 라인 — src에서 직접 작성한 유일한 SVG다 */}
      <svg id="preloader-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0.5" x2="100" y2="0.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
