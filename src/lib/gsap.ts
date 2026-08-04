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
  preloadMin: 1.8, // 프리로더 최소 노출 하한
  // 카운터·진행 라인이 실제 진행률을 따라잡는 시간. preloadMin보다 짧아야
  // 정상 경로에서 100에 먼저 도달한다 — 안 그러면 숫자가 덜 찬 채 커튼이 걷힌다
  preloadFill: 1.2,
  preloadTimeout: 8, // 프리로더 강제 퇴장(K11)
  handoffOverlap: 0.35, // 프리로더 퇴장 ↔ Hero 등장 겹침
};

// 시차 상수 — scatter는 Hero 관통에서 chars가 흩어지는 총 확산 시간
export const STAGGER = { char: 0.02, line: 0.08, row: 0.06, scatter: 0.3 };

// 3분기 미디어 쿼리 단일 출처(§5.1) — 모든 matchMedia가 이 객체를 그대로 넘긴다.
// 폭만으로 가르면 태블릿 가로(1024px 이상 터치)가 데스크톱으로 분류된다
export const MQ = {
  isDesktop:
    "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  // 좁은 화면 '또는' 거친 포인터 = 폰·태블릿(가로 포함)·좁게 연 창.
  // (A or B) 괄호 문법은 구형 Safari가 무시해 분기가 통째로 사라진다 — 콤마로 쓴다
  isMobile:
    "(prefers-reduced-motion: no-preference) and (max-width: 1023px), (prefers-reduced-motion: no-preference) and (pointer: coarse)",
  reduced: "(prefers-reduced-motion: reduce)",
  // 포인터 정밀도 게이트(§6.1 커서 추적 광원) — 위 3분기와 직교한다.
  // 터치에는 따라갈 커서가 없어 광원이 마지막 탭 위치에 굳는다
  finePointer: "(pointer: fine)",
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
