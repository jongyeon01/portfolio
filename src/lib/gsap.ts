"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { Observer } from "gsap/Observer";
import { CustomEase } from "gsap/CustomEase";

// 플러그인 등록 단일 지점 — 컴포넌트는 이 파일에서만 가져다 쓴다
// ScrollToPlugin은 등록하지 않는다(사용처 없음, §5)
gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  ScrambleTextPlugin,
  DrawSVGPlugin,
  Flip,
  Observer,
  CustomEase,
);

// 하우스 이징 — 사이트 전체가 이 둘만 사용
export const EASE = {
  settle: CustomEase.create("settle", "0.16,1,0.3,1"), // 등장·정착
  swift: CustomEase.create("swift", "0.4,0,0.2,1"), // UI 반응
};

// 시간 상수 — 컴포넌트에 duration 리터럴 금지
export const DUR = {
  quick: 0.16, // hover·press 등 UI 즉답
  base: 0.28, // 일반 등장
  hero: 0.9, // 히어로 1회성 연출
  preloadMin: 0.6, // 프리로더 최소 노출 하한
  preloadTimeout: 8, // 프리로더 강제 퇴장(K11)
  handoffOverlap: 0.35, // 프리로더 퇴장 ↔ Hero 등장 겹침
};

// 시차 상수
export const STAGGER = { char: 0.02, line: 0.08, row: 0.06 };

// 3분기 미디어 쿼리 단일 출처(§5.1) — 모든 matchMedia가 이 객체를 그대로 넘긴다
export const MQ = {
  isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
  isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
};

export {
  gsap,
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  SplitText,
  ScrambleTextPlugin,
  DrawSVGPlugin,
  Flip,
  Observer,
  CustomEase,
};
