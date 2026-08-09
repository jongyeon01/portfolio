"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollSmoother, ScrollTrigger, DUR, EASE } from "@/lib/gsap";
import { projects } from "@/data/projects";
import { releaseHeroIntro } from "@/lib/handoff";
import { isReturning } from "@/lib/flip-route";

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

      // 하나라도 없으면 진행 표시를 포기하고 커튼만 걷는다 — `!`로 단언하면
      // null에 트윈이 걸려 이펙트가 죽고, 커튼이 안 걷혀 K16 페일세이프
      // 10초를 기다려야 화면이 나온다
      const countEl = el.querySelector<HTMLElement>("#preloader-count");
      const lineEl = el.querySelector<SVGLineElement>("#preloader-line line");
      if (!countEl || !lineEl) {
        gsap.set(el, { autoAlpha: 0, display: "none" });
        releaseHeroIntro();
        return;
      }
      const wrapper = document.querySelector<HTMLElement>("#smooth-wrapper");

      // 새로고침·뒤로가기의 스크롤 복원이 남으면 Hero가 지나간 위치에서 재생된다.
      // **1차 방어는 layout.tsx의 첫 페인트 전 스크립트다** — 여기(이펙트)는
      // 브라우저 복원보다 늦을 수 있어 혼자서는 못 막는다. 남겨 두는 건
      // 하이드레이션 중 Next 라우터가 auto로 되돌리는 경우의 재확인용이다
      history.scrollRestoration = "manual";

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // 상세에서 돌아온 길이면 커튼을 치지 않는다 — 이미 본 사람을 다시
      // 2.7초 붙잡는 데다, 그동안 비행 중인 Flip 클론이 목적지를 못 찾는다
      const returning = isReturning();
      // 이번 세션에 이미 커튼을 봤다 — 표식은 layout.tsx의 첫 페인트 전
      // 스크립트가 세운다(여기서 sessionStorage를 다시 읽지 않는 이유: 그
      // 스크립트가 이미 값을 써 버려 지금 읽으면 항상 참이다)
      const seen = "preloaded" in document.body.dataset;
      // 커튼 없이 즉시 통과하는 두 경로. **스크롤 처리는 정반대라** 아래
      // unlock에서는 이 묶음이 아니라 returning으로 갈린다 — 복귀는 landOnList가
      // 떠났던 행으로 되돌리고, seen은 0으로 밀어야 "새로고침하면 Hero"가 성립한다
      const instant = returning || seen;

      // 잠금 — 스무더는 isDesktop에서만 존재한다(P16). 여기서 잡히려면
      // page.tsx에서 <SmoothScroll />가 <Preloader />보다 **위**여야 한다.
      // 복귀 경로는 아래에서 exit(false)를 동기로 부르므로 잠금 수명이 0틱이다 —
      // 지킬 것이 없는데 paused(true)의 내부 스크롤 쓰기만 landOnList의 복원과
      // 겹치므로 아예 잠그지 않는다
      const smoother = ScrollSmoother.get();
      // 네이티브 분기(모바일·reduced)는 body overflow로 못 막는다 — html에
      // overflow-y가 있어 body → 뷰포트 전파가 끊긴다(globals.css). 스무더가
      // paused(true)에서 쓰는 것과 **같은 수단**으로 입력을 막는다: 레이아웃을
      // 한 픽셀도 안 건드려 스크롤바 폭 변화(3px 튐)가 원리적으로 없다.
      // type에 scroll이 필요하다 — 키보드·스크롤바 드래그·중클릭 오토스크롤은
      // preventDefault 대상이 아니라 되돌리는 것 말고 막을 방법이 없다
      let blocker: ReturnType<typeof ScrollTrigger.observe> | undefined;
      if (!instant) {
        if (smoother) smoother.paused(true);
        else
          blocker = ScrollTrigger.observe({
            preventDefault: true,
            allowClicks: true,
            debounce: false,
            type: "wheel,touch,scroll",
            onChangeY: () => window.scrollTo(0, 0),
          });
        wrapper?.setAttribute("inert", "");
      }

      // 잠금 해제는 스크롤을 0으로 되돌린 '뒤' refresh 한다(K13)
      const unlock = () => {
        blocker?.kill();
        blocker = undefined;
        // Next 라우터가 하이드레이션 중 replaceState로 새 히스토리 항목을 만들면
        // 위에서 준 manual이 auto로 초기화된다(실측). 여기서 한 번 더 못 박는다
        history.scrollRestoration = "manual";
        // 복귀 경로에서는 0으로 되돌리지 않는다 — landOnList가 떠났던 행으로
        // 스크롤을 복원하는데, 여기서 0을 밀면 그 복원과 싸운다
        if (smoother) {
          if (!returning) smoother.scrollTo(0, false);
          smoother.paused(false);
        } else if (!returning) {
          window.scrollTo(0, 0);
        }
        wrapper?.removeAttribute("inert");
        ScrollTrigger.refresh();
      };

      // 카운터와 진행 라인은 같은 값을 따른다. 갱신마다 현재값 → 목표값을
      // 트윈해 로드가 몰려도 숫자가 튀지 않게 한다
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
          duration: DUR.base,
          ease: EASE.swift,
          onUpdate: render,
        });
        gsap.to(lineEl, { drawSVG: to, duration: DUR.base, ease: EASE.swift });
      };

      gsap.set(lineEl, { drawSVG: "0% 0%" });

      const started = performance.now();
      let exited = false;

      const exit = (forced: boolean) => {
        if (exited) return;
        exited = true;
        hard.kill();

        // reduced와 복귀 — 커튼도 카운터 트윈도 없이 즉시 걷는다.
        // 복귀는 Hero 진입도 건너뛴다(skip): 핀이 진입 완료 뒤에 생기는데,
        // 재생을 기다리면 그 0.9초 동안 되돌아갈 행의 좌표가 확정되지 않는다
        if (reduced || instant) {
          gsap.set(el, { autoAlpha: 0, display: "none" });
          // **재방문에서도 Hero 진입을 건너뛴다(skip).** 커튼만 걷고 진입을
          // 재생하면 깜빡인다 — 진입 타임라인은 from/fromTo라 immediateRender로
          // **생성 순간** 시작값(서브·CTA autoAlpha 0)이 DOM에 박히는데, 그
          // 생성은 fonts.ready 뒤다. 커튼이 없으면 그 순서가 눈에 그대로 보인다:
          // 실측(재방문 1440) Hero가 4프레임(0~57ms) 온전히 보이다가 t=72ms에
          // 서브·CTA가 사라지고 944ms를 숨어 있다가 다시 올라왔다.
          // registerHeroIntro는 생성 직후 같은 틱에 finish()를 부르므로
          // skip 경로에서는 그 숨김이 페인트되지 않는다
          releaseHeroIntro(instant);
          unlock();
          return;
        }

        const tl = gsap.timeline({ onComplete: unlock });

        // 강제 퇴장이면 카운터를 100까지 채운 뒤에 커튼을 시작한다(K11)
        if (forced) {
          tl.to(shown, {
            value: 100,
            duration: DUR.base,
            ease: EASE.swift,
            onUpdate: render,
          }).to(
            lineEl,
            { drawSVG: "0% 100%", duration: DUR.base, ease: EASE.swift },
            "<",
          );
        }

        tl.to(countEl, {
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

      // 로드가 아무리 빨라도 최소 노출은 지킨다.
      // 이때 남는 대기 시간만큼 카운터·라인을 100까지 끌고 간다 — 표시가
      // 먼저 도착해 멈춰 있는 구간을 없앤다(실측 616ms 정지).
      // 재는 값은 그대로 실측이고 그리는 속도만 대기에 맞춘다
      const ready = () => {
        const elapsed = (performance.now() - started) / 1000;
        const wait = Math.max(0, DUR.preloadMin - elapsed);
        if (wait > 0 && !reduced) {
          gsap.to(shown, {
            value: 100,
            duration: wait,
            ease: EASE.swift,
            overwrite: true,
            onUpdate: render,
          });
          gsap.to(lineEl, {
            drawSVG: "0% 100%",
            duration: wait,
            ease: EASE.swift,
            overwrite: true,
          });
        }
        gsap.delayedCall(wait, () => exit(false));
      };

      // 에셋이 영영 안 와도 반드시 퇴장한다(K11)
      const hard = gsap.delayedCall(DUR.preloadTimeout, () => exit(true));

      // 복귀는 로딩을 기다리지 않는다 — 에셋은 이미 캐시에 있고 preloadMin은
      // 첫 방문의 최소 노출 규칙이다. 아래 파이프라인은 그대로 두되 exited
      // 플래그가 뒤늦은 ready()를 흘린다(exit은 hard 선언 뒤여야 한다 — TDZ)
      if (instant) exit(false);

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
        blocker?.kill();
        wrapper?.removeAttribute("inert");
      };
    },
    { scope: root },
  );

  return (
    <div id="preloader" ref={root}>
      <span id="preloader-count" className="font-display" role="status" aria-live="polite">
        00
      </span>
      {/* DrawSVG 전용 장식 라인 — src에서 직접 작성한 유일한 SVG다.
          non-scaling-stroke를 붙이면 안 된다: viewBox 스케일이 비균등이라
          (1440에서 scaleX 2.88 / scaleY 2) 브라우저가 대시 길이를 y 스케일로 나눠
          패턴이 타일링되고 막대가 여러 조각으로 끊긴다 */}
      <svg id="preloader-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0.5" x2="100" y2="0.5" />
      </svg>
    </div>
  );
}
