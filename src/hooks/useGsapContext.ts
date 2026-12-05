"use client";

import { useEffect, useRef } from "react";
import { getGsap } from "@/lib/motion/gsap";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

export function useGsapContext(
  callback: (ctx: { gsap: ReturnType<typeof getGsap>["gsap"]; ScrollTrigger: ReturnType<typeof getGsap>["ScrollTrigger"] }) => void,
  deps: React.DependencyList = []
) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const { gsap, ScrollTrigger } = getGsap();
    const ctx = gsap.context(() => {
      callback({ gsap, ScrollTrigger });
    }, scopeRef);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scopeRef;
}
