import About from "@/components/About";
import BackToTop from "@/components/BackToTop";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import Principles from "@/components/Principles";
import Project from "@/components/Project";
import { PageTransition } from "@/components/ProjectTransition";

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Project />
      <About />
      <Principles />
      <Contact />
      <BackToTop />
    </PageTransition>
  );
}
