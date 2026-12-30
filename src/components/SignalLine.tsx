"use client";

import { useEffect, useRef } from "react";

/**
 * 이미지와 글 사이의 오렌지 경계선. 부모가 relative여야 한다.
 * 움직임은 CSS(.signal-line, .reveal-*)에 있고, 여기서는 화면 밖에 있던 것이 들어올 때 한 번 재생되게만 한다.
 * 함께 재생할 범위는 가장 가까운 data-reveal 요소이고, 없으면 부모다.
 * JS가 없거나 동작 줄이기 설정이면 완성된 모습이 그대로 보인다.
 */
export default function SignalLine({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = ref.current;
    const area = line?.closest("[data-reveal]") ?? line?.parentElement;
    if (!area) return;
    // 링크 hover 같은 transition은 빼고 keyframes 애니메이션만 고른다
    const animations = area
      .getAnimations({ subtree: true })
      .filter((animation) => animation instanceof CSSAnimation);
    if (animations.length === 0) return;

    // 처음부터 화면에 있던 영역은 CSS가 이미 재생했으므로 건드리지 않는다
    const { top, bottom } = area.getBoundingClientRect();
    if (top < innerHeight && bottom > 0) return;

    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        for (const animation of animations) animation.play();
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(area);
    return () => {
      observer.disconnect();
      for (const animation of animations) animation.finish();
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`signal-line absolute inset-y-0 w-px bg-accent ${className}`}
    />
  );
}
