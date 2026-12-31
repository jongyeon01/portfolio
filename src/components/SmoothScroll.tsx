"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let lenis: Lenis | undefined;

    const update = () => {
      lenis?.destroy();
      lenis = undefined;

      if (motion.matches) return;

      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        smoothWheel: true,
        wheelMultiplier: 1,
        syncTouch: false,
        anchors: true,
        stopInertiaOnNavigate: true,
      });
    };

    update();

    motion.addEventListener("change", update);

    return () => {
      motion.removeEventListener("change", update);
      lenis?.destroy();
    };
  }, []);

  return null;
}
