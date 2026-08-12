"use client";

import { useRef } from "react";
import { FaArrowCircleRight } from "react-icons/fa";
import { gsap, useGSAP, DUR, EASE, MQ } from "@/lib/gsap";

// 커서가 화살표로 바뀌는 대상 — '누를 수 있는 것'만 센다.
// a[href]로 좁히는 이유: href 없는 <a>는 클릭 대상이 아니다
const CLICKABLE = 'a[href], button, [role="button"], summary';

/**
 * 커스텀 커서 — 기본은 accent 도트, 클릭 가능한 요소 위에서는 화살표.
 * layout.tsx에 마운트해 메인·상세 양쪽을 덮는다(상세에도 링크가 있다).
 * ScrollSmoother wrapper 바깥이라 fixed 기준계가 온전하다(§5.3).
 * 포인터가 정밀한 기기 전용 — 터치에는 따라갈 커서 자체가 없다.
 */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // 하나라도 없으면 연출만 건너뛴다 — `!` 단언은 마크업이 바뀌는 순간
      // null에 트윈이 걸려 커서가 통째로 죽는다
      const dot = el.querySelector<HTMLElement>("[data-cursor-dot]");
      const arrow = el.querySelector<HTMLElement>("[data-cursor-arrow]");
      if (!dot || !arrow) return;

      const mm = gsap.matchMedia();

      mm.add(MQ, (ctx) => {
        if (!ctx.conditions?.finePointer) return;
        const reduced = !!ctx.conditions.reduced;

        // 네이티브 커서는 여기서만 끈다. CSS 미디어 쿼리로 두면 JS가 죽었을 때
        // 아무 커서도 없는 화면이 남는다
        document.documentElement.dataset.cursor = "custom";

        gsap.set(el, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
        gsap.set(arrow, { scale: 0.4, opacity: 0 });

        // **위치에는 이징을 걸지 않는다 — 커서는 OS 포인터와 1:1이어야 한다.**
        // 0.16s lerp를 걸었더니 "감도가 느리고 한번에 확 확 움직인다"는 제보를 받았다:
        // 빠르게 움직이면 뒤처졌다가 몰아서 따라붙는다. 트윈 없이 좌표를 그대로 쓴다.
        //
        // **쓰기는 핸들러 안에서 즉시, 단 x·y를 한 번에 쓴다.**
        // 두 번(`x` 세터 + `y` 세터)으로 나누면 이벤트 1건당 transform을 두 번
        // 다시 그린다(실측 200 이벤트 → 400 쓰기). quickSetter의 "css"는 둘을
        // 한 객체로 받아 렌더가 1회다.
        // **rAF(gsap.ticker)로 미루면 안 된다** — 티커는 ScrollSmoother와 공유하는
        // 루프라, 그 프레임의 rAF가 이미 지난 뒤 도착한 이벤트는 한 프레임(8~16ms)을
        // 통째로 기다린다. 커서에 그 한 프레임이 곧 "느리다"다.
        // 브라우저가 고빈도 입력을 합쳐(coalesce) 최신 샘플만 넘기므로 이벤트 쪽에
        // 적체는 없다 — 남는 비용은 페인트뿐이고 그건 globals.css의 will-change가 막는다
        const setPos = gsap.quickSetter(el, "css") as (v: Record<string, number>) => void;

        // 도트 ↔ 화살표 교체. 위치와 달리 이건 상태 변화라 트윈이 맞다.
        // 전환이 드물어 paused 타임라인을 뒤집는다
        const morph = gsap
          .timeline({ paused: true })
          .to(dot, { scale: 0, opacity: 0, duration: DUR.quick, ease: EASE.swift }, 0)
          .to(arrow, { scale: 1, opacity: 1, duration: DUR.quick, ease: EASE.swift }, 0);

        // reduced는 최종 상태를 즉시 표시한다(§5.1) — 트윈 대신 progress를 꽂는다
        const setActive = (on: boolean) => {
          if (reduced) morph.progress(on ? 1 : 0);
          else if (on) morph.play();
          else morph.reverse();
        };
        const fade = (to: number) => {
          if (reduced) gsap.set(el, { autoAlpha: to });
          else gsap.to(el, { autoAlpha: to, duration: DUR.quick, ease: EASE.swift });
        };

        // 첫 이동에서 비로소 드러낸다 — 그전에는 포인터 위치를 알 수 없어
        // 좌상단(0,0)에 도트가 앉는다
        let placed = false;
        const onMove = (e: PointerEvent) => {
          setPos({ x: e.clientX, y: e.clientY });
          if (!placed) {
            placed = true;
            fade(1);
          }
        };

        // pointerover는 요소 경계를 넘을 때만 발화한다 — pointermove마다
        // closest를 도는 것보다 싸고, 링크의 자식으로 들어가도 판정이 유지된다
        const onOver = (e: PointerEvent) => {
          setActive(!!(e.target as Element | null)?.closest?.(CLICKABLE));
        };

        // 창 밖으로 나가면 감춘다 — 안 그러면 마지막 좌표에 도트가 남는다.
        // document에 거는 pointerleave는 창을 벗어날 때만 발화한다(실측: target === document
        // 인 1건뿐). 요소 간 이동에서도 발화하는 건 capture 단계로 등록했을 때다
        const onLeave = () => fade(0);
        const onEnter = () => {
          if (placed) fade(1);
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerover", onOver, { passive: true });
        document.addEventListener("pointerleave", onLeave);
        document.addEventListener("pointerenter", onEnter);

        return () => {
          delete document.documentElement.dataset.cursor;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerover", onOver);
          document.removeEventListener("pointerleave", onLeave);
          document.removeEventListener("pointerenter", onEnter);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    // 초기 visibility는 globals.css가 hidden으로 잡는다 — JS가 없거나
    // 터치 기기면 그대로 숨은 채 남는다
    <div id="cursor" ref={root} aria-hidden>
      <span data-cursor-dot className="size-3 rounded-full bg-accent" />
      {/* FaArrowCircleRight는 원에서 화살표를 '도려낸' 모양이라 그 구멍으로 뒤
          텍스트가 그대로 비친다 — 뒤판을 깔아 막는다. 원(30px)보다 작은 26px라
          accent 테두리 밖으로 새지 않고, 화살표는 bg 색으로 읽힌다.
          아이콘에 relative가 필요하다: 뒤판이 positioned라 그냥 두면 정적인
          아이콘 위에 덮인다(같은 스태킹 컨텍스트에서 positioned가 먼저 위로 온다) */}
      <span data-cursor-arrow className="absolute flex size-7.5 items-center justify-center">
        <span className="absolute size-6.5 rounded-full bg-bg" />
        <FaArrowCircleRight className="relative size-7.5 text-accent" />
      </span>
    </div>
  );
}
