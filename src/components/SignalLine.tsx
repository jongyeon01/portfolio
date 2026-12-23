"use client";

import { useEffect, useRef } from "react";

/**
 * 이미지와 글 사이의 오렌지 경계선. 부모가 relative여야 한다.
 * 움직임은 CSS(.signal-line)에 있고, 여기서는 화면 밖에 있던 선이 들어올 때 한 번 재생되게만 한다.
 * JS가 없거나 동작 줄이기 설정이면 완성된 선이 그대로 보인다.
 */
export default function SignalLine({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = ref.current;
    const area = line?.parentElement;
    const animation = line?.getAnimations()[0];
    if (!area || !animation) return;

    // 처음부터 화면에 있던 선은 CSS가 이미 재생했으므로 건드리지 않는다
    const { top, bottom } = area.getBoundingClientRect();
    if (top < innerHeight && bottom > 0) return;

    animation.pause();
    animation.currentTime = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        animation.play();
        observer.disconnect();
      },
      { threshold: 0.12 },
    );
    observer.observe(area);
    return () => {
      observer.disconnect();
      animation.finish();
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
