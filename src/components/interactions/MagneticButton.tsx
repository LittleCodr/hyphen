"use client";

import { useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Magnetic button — the control leans toward the cursor inside a proximity
 * radius, and the label leans further than the shell, which reads as the text
 * being pulled through the surface.
 */
type MagneticProps = {
  children: ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
} & (
  | ({ as?: "button" } & React.ButtonHTMLAttributes<HTMLButtonElement>)
  | ({ as: "a" } & React.AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ as: "div" } & React.HTMLAttributes<HTMLDivElement>)
);

export function MagneticButton({
  children,
  strength = 0.32,
  radius = 90,
  className = "",
  as: Tag = "button",
  ...rest
}: MagneticProps) {
  const shellRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const shell = shellRef.current;
    const label = labelRef.current;
    if (!shell || prefersReducedMotion()) return;

    const r = shell.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const falloff = Math.max(0, 1 - dist / (radius + r.width / 2));

    shell.style.transform = `translate3d(${dx * strength * falloff}px, ${dy * strength * falloff}px, 0)`;
    if (label) {
      // The label travels ~1.6x the shell, so it leads the movement.
      label.style.transform = `translate3d(${dx * strength * falloff * 0.6}px, ${dy * strength * falloff * 0.6}px, 0)`;
    }
  };

  const reset = () => {
    const shell = shellRef.current;
    const label = labelRef.current;
    if (shell) shell.style.transform = "translate3d(0,0,0)";
    if (label) label.style.transform = "translate3d(0,0,0)";
  };

  const Component = Tag as React.ElementType;

  return (
    <Component
      ref={shellRef}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`inline-flex items-center justify-center ${className}`}
      style={{
        transition: "transform var(--dur-slow) var(--ease-spring)",
        willChange: "transform",
      }}
      {...rest}
    >
      <span
        ref={labelRef}
        className="pointer-events-none inline-flex items-center gap-2"
        style={{ transition: "transform var(--dur-slow) var(--ease-spring)" }}
      >
        {children}
      </span>
    </Component>
  );
}
