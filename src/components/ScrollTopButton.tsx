"use client";

import { useRef } from "react";
import { FaArrowUp } from "react-icons/fa6";
import { gsap, useGSAP, ScrollSmoother, DUR, EASE, MQ } from "@/lib/gsap";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * 우측 하단 고정 최상단 이동 버튼. layout 마운트라 메인·상세를 다 덮고,
 * body 직속 fixed라 wrapper 바깥 조건(§5.3)도 만족한다.
 * 한 화면 이상 내려가야 나타난다 — 첫 화면에서는 눌 곳이 없다.
 */
export default function ScrollTopButton() {
  const button = useRef<HTMLButtonElement>(null);

  function toTop() {
    // Hero jump()와 같은 분기 — 스무더가 있으면 네이티브 앵커·스크롤이 죽어 있다
    const smoother = ScrollSmoother.get();
    if (smoother) {
      smoother.scrollTo(0, true);
      return;
    }
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia(MQ.reduced).matches ? "auto" : "smooth",
    });
  }

  useGSAP(
    () => {
      const el = button.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add(MQ, (ctx) => {
        const reduced = !!ctx.conditions?.reduced;
        // autoAlpha — 숨은 동안 탭 순서에서도 빠진다(스크롤 0에서는 기능이 없다)
        gsap.set(el, { autoAlpha: 0 });

        let shown = false;
        const onScroll = () => {
          const next = window.scrollY > window.innerHeight;
          if (next === shown) return;
          shown = next;
          // 보일 때 인라인 opacity를 비운다 — 남으면 클래스의
          // active:opacity-70(터치 press 피드백)이 영영 못 이긴다
          if (reduced) {
            gsap.set(el, { autoAlpha: next ? 1 : 0 });
            if (next) gsap.set(el, { clearProps: "opacity" });
          } else {
            gsap.to(el, {
              autoAlpha: next ? 1 : 0,
              duration: DUR.quick,
              ease: EASE.swift,
              clearProps: next ? "opacity" : "",
            });
          }
        };
        onScroll();
        // ScrollSmoother도 네이티브 스크롤 위치가 소스라 양쪽 라우트에서 동작한다
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
      });

      return () => mm.revert();
    },
    { scope: button },
  );

  return (
    <button
      ref={button}
      type="button"
      aria-label="맨 위로"
      onClick={toTop}
      // 초기 invisible: JS가 없으면 이 버튼은 스크롤도 못 옮기니 숨은 채가 맞다.
      // z-40 — Flip 클론(z-30) 위, 프리로더(z-50) 아래
      className={cn(
        buttonVariants({ variant: "outline", size: "none" }),
        "invisible fixed right-6 bottom-6 z-40 flex size-12 items-center justify-center bg-bg",
      )}
    >
      <FaArrowUp aria-hidden />
    </button>
  );
}
