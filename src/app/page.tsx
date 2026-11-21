import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import SmoothScroll from "@/components/SmoothScroll";

/**
 * 메인 골격 — Hero → Project → Contact가 한 흐름으로 스크롤된다.
 * 고정 요소(광원)는 wrapper 바깥에 둔다(§5.3).
 */
export default function Home() {
  return (
    <>
      <div id="ambient" aria-hidden />
      <SmoothScroll />
      <div id="smooth-wrapper">
        <main id="smooth-content" className="bg-bg">
          <Hero />
          <Projects />
          <Contact />
        </main>
      </div>
    </>
  );
}
