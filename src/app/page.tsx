import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Preloader from "@/components/Preloader";
import Projects from "@/components/Projects";
import SmoothScroll from "@/components/SmoothScroll";

/**
 * 최종 골격으로 조립한다(§7 Phase 1-12).
 * wrapper/content는 ScrollSmoother가 없어도 그냥 div라 정적 레이아웃에 영향이 없고,
 * 지금 짜두면 Phase 2는 ScrollSmoother.create 호출만 추가하면 된다.
 * 고정 요소(광원·Contact)는 wrapper 바깥에 둔다(§5.3).
 */
export default function Home() {
  return (
    <>
      <div id="ambient" aria-hidden />
      {/* **SmoothScroll은 Preloader보다 위여야 한다.** 렌더 결과가 null이라
          DOM 출력은 같지만, React가 layout effect를 트리 순서로 돌리므로 이
          순서라야 프리로더가 잠글 시점에 ScrollSmoother.get()이 인스턴스를
          돌려준다. 뒤집으면 데스크톱 잠금이 통째로 실행되지 않는다(실측:
          프리로더 중 휠 1400 → scrollY 1400, 콘텐츠 −1152px) */}
      <SmoothScroll />
      {/* wrapper 바깥 최상위 레이어(§5.3). 서버 마크업에 포함돼야
          Hero가 첫 페인트에 새어 나오지 않는다(K14) */}
      <Preloader />
      <div id="smooth-wrapper">
        <main id="smooth-content">
          {/* 커튼 — 뒤에 고정된 Contact를 가린다. 걷히면서 푸터가 드러난다(§6.3).
              data-texture는 배경 질감(종이 결)이다 — 불투명한 층이 갖는다(globals.css).
              여기가 빠지면 Hero·Project 구간만 맨살이 된다 */}
          <div data-texture className="pointer-events-auto bg-bg">
            <Hero />
            <Projects />
          </div>
          {/* 커튼이 걷힐 스크롤 거리. 높이는 isDesktop 분기가 채운다(§6.3) */}
          <div id="contact-spacer" aria-hidden />
        </main>
      </div>
      <Contact />
    </>
  );
}
