"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

const LazyBottleCanvas = dynamic(
  () => import("./ProductBottle3DCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[var(--color-bg-clinical)] text-xs uppercase tracking-widest text-[var(--color-ink-muted)]">
        Loading 3D Studio View...
      </div>
    ),
  }
);

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function ProductBottle3D({
  modelType = "dropper",
  accentHex = "#E7A95A",
  fallbackImageUrl,
  fallbackAlt,
}: {
  modelType?: "dropper" | "tube" | "jar" | "mist" | "lipbalm";
  accentHex?: string;
  fallbackImageUrl: string;
  fallbackAlt: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(prefersReducedMotion());
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallback = (
    <div className="relative flex h-full w-full items-center justify-center bg-[var(--color-bg-secondary)] p-8 text-center">
      {fallbackImageUrl ? (
        <Image
          src={fallbackImageUrl}
          alt={fallbackAlt}
          fill
          className="object-contain p-8"
        />
      ) : (
        <p className="text-xs uppercase tracking-widest text-[var(--color-ink-muted)]">
          {fallbackAlt}
        </p>
      )}
    </div>
  );

  return (
    <div ref={wrapperRef} className="relative h-full w-full select-none">
      <WebGLErrorBoundary fallback={fallback}>
        <LazyBottleCanvas
          modelType={modelType}
          accentHex={accentHex}
          autoRotate={!reduced}
          paused={!inView}
        />
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium tracking-wide text-[var(--color-ink-secondary)] backdrop-blur-sm">
        Drag to rotate 360°
      </div>
    </div>
  );
}
