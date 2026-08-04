import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";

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
      <div id="smooth-wrapper">
        <main id="smooth-content">
          <Hero />
          <Projects />
        </main>
      </div>
      <Contact />
    </>
  );
}
