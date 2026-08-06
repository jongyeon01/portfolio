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
import { releaseHeroIntro, whenHeroPinned } from "@/lib/handoff";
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

      const labelEl = el.querySelector<HTMLElement>("#preloader-label")!;
      const countEl = el.querySelector<HTMLElement>("#preloader-count")!;
      const lineEl = el.querySelector<SVGLineElement>("#preloader-line line")!;
      const wrapper = document.querySelector<HTMLElement>("#smooth-wrapper");

      // 새로고침·뒤로가기의 스크롤 복원이 남으면 Hero가 지나간 위치에서 재생된다
      history.scrollRestoration = "manual";

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // 상세에서 돌아온 길이면 커튼을 치지 않는다 — 이미 본 사람을 다시
      // 2.7초 붙잡는 데다, 그동안 비행 중인 Flip 클론이 목적지를 못 찾는다
      const returning = isReturning();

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
        // 복귀 경로에서는 0으로 되돌리지 않는다 — landOnList가 떠났던 행으로
        // 스크롤을 복원하는데, 여기서 0을 밀면 그 복원과 싸운다
        if (smoother) {
          if (!returning) smoother.scrollTo(0, false);
          smoother.paused(false);
        } else {
          if (!returning) window.scrollTo(0, 0);
          document.body.style.overflow = "";
        }
        wrapper?.removeAttribute("inert");
        ScrollTrigger.refresh();
      };

      // 관통 핀이 설 때까지 잠금을 붙든다(P30). 커튼이 걷히는 즉시 열면
      // 핀 없는 683ms 동안 스크롤할 수 있고, 그 뒤 핀이 생기며 문서가
      // 120vh 늘어 화면이 위로 튄다 — 새로고침해야만 보이는 그 증상이다.
      // 이 구간은 어차피 진입 애니메이션이 도는 중이라 볼 시간이지
      // 스크롤할 시간이 아니다.
      //
      // **타이머가 반드시 있어야 한다**: 폰트 로드가 실패하면(K11 강제 퇴장)
      // SplitText도 진입도 없어 핀 신호가 영영 오지 않는다. 그때 잠금이
      // 남으면 페이지가 통째로 얼어붙는다 — 튐보다 훨씬 나쁘다
      let unlocked = false;
      const openScroll = () => {
        if (unlocked) return;
        unlocked = true;
        unlock();
      };
      const unlockWhenPinned = () => {
        const bail = gsap.delayedCall(DUR.hero * 2, openScroll);
        whenHeroPinned(() => {
          bail.kill();
          openScroll();
        });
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

      if (!reduced) {
        // 세로 이동 없이 시차 페이드만 — 등폭 서체에서 글자별 y 오프셋은
        // baseline을 무너뜨려 라벨이 계단처럼 물결친다(visual-verdict 지적).
        // 모노 라벨은 정렬 자체가 정보다
        const labelSplit = SplitText.create(labelEl, { type: "chars" });
        gsap.from(labelSplit.chars, {
          autoAlpha: 0,
          duration: DUR.base,
          ease: EASE.settle,
          stagger: STAGGER.char,
        });
      }

      const started = performance.now();
      let exited = false;

      const exit = (forced: boolean) => {
        if (exited) return;
        exited = true;
        hard.kill();

        // reduced와 복귀 — 커튼도 카운터 트윈도 없이 즉시 걷는다.
        // 복귀는 Hero 진입도 건너뛴다(skip): 핀이 진입 완료 뒤에 생기는데,
        // 재생을 기다리면 그 0.9초 동안 되돌아갈 행의 좌표가 확정되지 않는다
        // 이 둘은 핀을 기다리지 않는다. reduced엔 핀 자체가 없고(Hero가
        // 조기 반환), 복귀는 landOnList의 스크롤 복원이 잠금 해제를 전제한다
        if (reduced || returning) {
          gsap.set(el, { autoAlpha: 0, display: "none" });
          releaseHeroIntro(returning);
          openScroll();
          return;
        }

        const tl = gsap.timeline({ onComplete: unlockWhenPinned });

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
      if (returning) exit(false);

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
      {/* DrawSVG 전용 장식 라인 — src에서 직접 작성한 유일한 SVG다.
          non-scaling-stroke를 붙이면 안 된다: viewBox 스케일이 비균등이라
          (scaleX 12.96 / scaleY 2) 브라우저가 대시 길이를 y 스케일로 나눠
          패턴이 타일링되고 막대가 여러 조각으로 끊긴다 */}
      <svg id="preloader-line" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden>
        <line x1="0" y1="0.5" x2="100" y2="0.5" />
      </svg>
    </div>
  );
}
