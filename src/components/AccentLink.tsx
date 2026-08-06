"use client";

import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { gsap, DUR, EASE } from "@/lib/gsap";

/**
 * AccentLink — 메타 티어 링크 + DrawSVG accent 밑줄(§6.3 밑줄 행, §13.7 상태 규격).
 * Contact 소셜 링크·상세 외부 링크·상세 돌아가기가 같은 규격이라 여기서 한 번만 적는다.
 *
 * 밑줄 구동은 소비 컴포넌트의 useGSAP 스코프에서 wireUnderlines가 맡는다 —
 * 링크마다 useGSAP를 두면 한 화면에 matchMedia가 링크 수만큼 뜬다.
 */

// 상태 규격은 §13.7이 단일 출처다 — **기본은 text-muted가 아니라 text-text**.
// 메타(라벨)만 muted이고 링크는 한 티어 밝게 쉰다. 둘을 같은 muted로 깔면
// 정지 상태에서 라벨과 컨트롤이 구분되지 않는다(터치엔 hover 신호가 없다).
// 밑줄은 CSS가 아니라 SVG가 그리므로 text-decoration 유틸을 쓰지 않는다.
// press는 opacity 0.7, transform 없음
const LINK_CLASS =
  "relative inline-flex w-fit items-center gap-2 font-mono text-meta uppercase text-text hover:text-accent active:opacity-70";

/**
 * 밑줄 SVG. 링크가 아닌 상호작용 요소(Contact의 COPY 버튼)도 같은 어포던스를
 * 쓰도록 내보낸다 — 부모에 `relative`와 `data-underline-link`만 붙이면 된다.
 *
 * viewBox 폭 100이 곧 DrawSVG의 사용자 단위 경로 길이다.
 * vector-effect="non-scaling-stroke"는 붙이지 않는다 — 가로 막대는 viewBox
 * 스케일이 항상 비균등이라 브라우저가 대시를 나눠 선이 조각난다(Phase 3 실패 사례).
 * strokeWidth 2도 px가 아니라 사용자 단위이고, 높이는 1:1이라 그대로 2px로 그려진다.
 */
export function Underline() {
  return (
    <svg
      aria-hidden
      className="absolute inset-x-0 -bottom-1 h-[2px] w-full"
      viewBox="0 0 100 2"
      preserveAspectRatio="none"
    >
      <line
        data-underline
        x1="0"
        y1="1"
        x2="100"
        y2="1"
        strokeWidth="2"
        className="stroke-accent"
      />
    </svg>
  );
}

export default function AccentLink({
  href,
  external = false,
  onClick,
  children,
}: {
  href: string;
  external?: boolean;
  // 내부 링크만 받는다 — 상세 '돌아가기'가 역방향 Flip을 걸어야 한다(§6.2).
  // 가로챌지 말지(modifier·중클릭)는 호출 측이 판단한다
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children: ReactNode;
}) {
  // 외부는 새 탭, 내부는 next/link로 클라이언트 전환한다
  return external ? (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      data-underline-link
      className={LINK_CLASS}
    >
      {children}
      <Underline />
    </a>
  ) : (
    <Link href={href} onClick={onClick} data-underline-link className={LINK_CLASS}>
      {children}
      <Underline />
    </Link>
  );
}

/**
 * 스코프 안의 모든 AccentLink 밑줄에 hover 트윈을 건다.
 * 호출 측이 reduced 분기를 이미 걸러낸 상태로 부른다 — 여기서 다시 재지 않는다.
 * 리스너는 signal 하나로 일괄 해제한다(해제 함수를 모아 둘 필요가 없다).
 */
export function wireUnderlines(root: HTMLElement, signal: AbortSignal) {
  root.querySelectorAll<HTMLElement>("[data-underline-link]").forEach((link) => {
    const line = link.querySelector<SVGLineElement>("[data-underline]");
    if (!line) return;

    // overwrite — 빠르게 들락거리면 그리기와 지우기가 겹쳐 중간 길이로 굳는다
    const draw = (to: string) =>
      gsap.to(line, {
        drawSVG: to,
        duration: DUR.quick,
        ease: EASE.swift,
        overwrite: true,
      });

    link.addEventListener("pointerenter", () => draw("0% 100%"), { signal });
    link.addEventListener("pointerleave", () => draw("0% 0%"), { signal });
  });
}
