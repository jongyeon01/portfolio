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
  // 목록 행의 이미지 커튼(§6.2). base(0.28)로는 화면 절반을 차지하는 16:9
  // 프레임이 걷히는 **과정**이 안 읽혀 "그냥 나타난다"로 보인다(사용자 제보).
  // hero(0.9)는 1회성 히어로 몫이라 행마다 쓰면 목록이 늘어진다
  reveal: 0.6,
  hero: 0.9, // 히어로 1회성 연출
  preloadMin: 0.6, // 프리로더 최소 노출 하한
  preloadTimeout: 8, // 프리로더 강제 퇴장(K11)
  // 프리로더 퇴장 ↔ Hero 등장 겹침. 0.35에서는 인계 시점에 커튼이 이미
  // 61% 걷혀 있어 글자가 마스크 위로 나오기 전에 화면이 비었다(실측).
  // 0.6이면 커튼 33% 지점에 인계돼 절반 이상 덮인 채로 글자가 올라온다.
  // 상한은 퇴장 타임라인 길이(1.18s) — 0.9 근처면 등장이 커튼 뒤에서 소모된다
  handoffOverlap: 0.6,
  // "COPIED" 배지가 머무는 시간(§6.3). 모션이 아니라 읽을 시간이라 UI 반응
  // 상한(300ms)의 대상이 아니다 — 배지 자체의 등장은 DUR.quick으로 돈다
  copyFeedback: 1.6,
  // Flip 클론 강제 제거(§6.2) — 트윈이 죽어도 잔여 클론이 남지 않게 한다.
  // hero(0.9)보다 넉넉히 뒤라 정상 경로에서는 onComplete가 먼저 걷는다
  cloneFailsafe: 3,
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
  // hover 게이트(§6.2 목록 호버) — 터치 기기는 탭에 mouseenter가 발화한다
  canHover: "(hover: hover) and (pointer: fine)",
  // 목록 게이지 레일 게이트(§6.2) — Tailwind `lg`와 **같은 1024다. 한쪽을 바꾸면 둘 다.**
  // 렌더 여부를 offsetHeight로 재면 안 된다: 태블릿을 세로↔가로로 돌려도
  // 위 3분기는 한 조건도 안 바뀌어 matchMedia가 재실행되지 않는데, CSS의 lg는
  // 바뀐다 → 레일만 나타나고 트리거가 없어 게이지가 100%로 굳는다
  wide: "(min-width: 1024px)",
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
