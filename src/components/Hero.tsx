"use client";

import type { CSSProperties } from "react";
import { FiArrowDown } from "react-icons/fi";
import { profile, statement } from "@/data/profile";

// 줄마다 글자 수를 넘겨 각 줄이 거터를 정확히 채우게 한다(§13.4)
const fitCh = (text: string) => ({ "--fit-ch": text.length }) as CSSProperties;

/**
 * Hero — 풀뷰포트, 타이포그래피 전용(이미지 없음).
 * Phase 1은 애니메이션 0. 모든 요소가 최종 상태로 렌더된다.
 */
export default function Hero() {
  return (
    <section
      id="hero"
      className="flex min-h-dvh flex-col justify-between gap-24 px-gutter py-section"
    >
      {/* 역할 라벨 — Phase 3에서 ScrambleText 대상이 된다 */}
      <p className="font-mono text-meta uppercase text-text-muted">
        {profile.role}
      </p>

      {/* accent 그라디언트는 정확히 한 단어(§13.8) */}
      <h1 className="font-display text-display-hero uppercase">
        {statement.map((line) => (
          <span
            key={line.text}
            style={fitCh(line.text)}
            className={
              line.accent
                ? "block text-fit-display text-gradient-accent glow-accent"
                : "block text-fit-display"
            }
          >
            {line.text}
          </span>
        ))}
      </h1>

      <div className="flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
        <p className="max-w-[52ch] text-lead text-text-muted">{profile.intro}</p>
        <span className="flex shrink-0 items-center gap-2 font-mono text-meta uppercase text-text-muted">
          SCROLL
          <FiArrowDown aria-hidden />
        </span>
      </div>
    </section>
  );
}
