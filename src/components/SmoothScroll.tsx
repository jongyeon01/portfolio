"use client";

import { gsap, useGSAP, ScrollSmoother, ScrollTrigger, MQ } from "@/lib/gsap";

/**
 * ScrollSmoother 기동 — 메인 page.tsx 전용(§4).
 * DOM은 page.tsx가 이미 가진 #smooth-wrapper/#smooth-content를 그대로 쓰고
 * 이 컴포넌트는 렌더 결과가 없다(§7 Phase 2 — "create 호출만 추가").
 */
export default function SmoothScroll() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    // 3분기 골격(§5.1). isMobile·reduced는 네이티브 스크롤로 남긴다 —
    // wrapper가 fixed가 되는 순간 바깥의 static #contact가 문서 최상단에 깔린다
    mm.add(MQ, (ctx) => {
      if (!ctx.conditions?.isDesktop) return;

      ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1, // 1 초과는 반응이 없는 것처럼 느껴진다(§5.2 함정 3)
        effects: true,
      });

      // 리빌 푸터 배치(§6.3) — 커튼 뒤에 고정하고 커튼이 걷힐 거리만큼
      // 스페이서를 벌린다. 스크럽·드리프트 같은 연출은 Phase 5 소관
      const contact = document.querySelector<HTMLElement>("#contact");
      const spacer = document.querySelector<HTMLElement>("#contact-spacer");
      if (!contact || !spacer) return;

      contact.classList.add("is-fixed");
      // 폰트 로드·뷰포트 변화로 푸터 높이가 바뀌면 스크롤 거리도 다시 맞춘다
      const resize = new ResizeObserver(() => {
        spacer.style.height = `${contact.offsetHeight}px`;
        ScrollTrigger.refresh();
      });
      resize.observe(contact);

      return () => {
        resize.disconnect();
        contact.classList.remove("is-fixed");
        spacer.style.height = "";
      };
    });

    return () => mm.revert();
  });

  return null;
}
