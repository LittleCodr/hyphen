"use client";

import { useGsapContext } from "@/hooks/useGsapContext";
import { MOTION_EASINGS, MOTION_TIMINGS } from "@/lib/motion/timings";

export function ScrollRevealSection({
  children,
  className = "",
  staggerSelector = ".reveal-item",
}: {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
}) {
  const scopeRef = useGsapContext(({ gsap }) => {
    const items = scopeRef.current?.querySelectorAll(staggerSelector);
    if (!items || items.length === 0) return;

    gsap.from(items, {
      y: 24,
      opacity: 0,
      duration: MOTION_TIMINGS.standard,
      stagger: 0.06,
      ease: MOTION_EASINGS.editorialReveal,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: scopeRef.current,
        start: "top 84%",
        once: true,
      },
    });
  }, []);

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
