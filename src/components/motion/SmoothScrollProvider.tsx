"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Coordinates Lenis smooth wheel scrolling with GSAP ScrollTrigger across routes,
 * resets scroll position to the top on page switches, and preserves native
 * scroll behavior inside drawers/modals and for reduced-motion users.
 */
export function SmoothScrollProvider() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const { gsap, ScrollTrigger } = getGsap();
    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      allowNestedScroll: true,
      anchors: true,
      prevent: (node) => Boolean(node.closest('[role="dialog"], [data-lenis-prevent]')),
    });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const isRouteSwitch =
      prevPathRef.current !== null && prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    const resetToTop = () => {
      if (window.location.hash) return;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.stop();
        lenis.scrollTo(0, { immediate: true, force: true });
        lenis.start();
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    if (isRouteSwitch) {
      resetToTop();
    }

    const frame = requestAnimationFrame(() => {
      if (isRouteSwitch) {
        resetToTop();
      }
      if (!prefersReducedMotion()) {
        const { ScrollTrigger } = getGsap();
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
