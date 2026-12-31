"use client";

import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

interface FlyToCartApi {
  /** Animates a clone of `from` into the registered cart target. */
  fly: (from: HTMLElement, imageUrl?: string) => void;
  /** Cart icon registers itself as the landing target. */
  registerTarget: (el: HTMLElement | null) => void;
}

const FlyToCartContext = createContext<FlyToCartApi | null>(null);

export function FlyToCartProvider({ children }: { children: ReactNode }) {
  const targetRef = useRef<HTMLElement | null>(null);

  const registerTarget = useCallback((el: HTMLElement | null) => {
    targetRef.current = el;
  }, []);

  const fly = useCallback((from: HTMLElement, imageUrl?: string) => {
    const target = targetRef.current;
    if (!target || prefersReducedMotion()) return;

    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    if (!a.width || !b.width) return;

    const ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      borderRadius: "16px",
      overflow: "hidden",
      zIndex: "95",
      pointerEvents: "none",
      background: "var(--color-bg-card)",
      boxShadow: "var(--shadow-elevated)",
      willChange: "transform, opacity",
    } satisfies Partial<CSSStyleDeclaration>);

    if (imageUrl) {
      const img = document.createElement("img");
      img.src = imageUrl;
      img.alt = "";
      Object.assign(img.style, {
        width: "100%",
        height: "100%",
        objectFit: "cover",
      } satisfies Partial<CSSStyleDeclaration>);
      ghost.appendChild(img);
    }

    document.body.appendChild(ghost);

    // Arc the ghost: horizontal travel finishes first, so it falls into the cart.
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);

    const anim = ghost.animate(
      [
        { transform: "translate3d(0,0,0) scale(1)", opacity: 1, offset: 0 },
        {
          transform: `translate3d(${dx * 0.75}px, ${dy * 0.28 - 60}px, 0) scale(0.56)`,
          opacity: 0.92,
          offset: 0.55,
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.14)`,
          opacity: 0.3,
          offset: 1,
        },
      ],
      { duration: 720, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" }
    );

    anim.onfinish = () => {
      ghost.remove();
      // Land: the cart badge takes the impact.
      target.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.28)" },
          { transform: "scale(0.94)" },
          { transform: "scale(1)" },
        ],
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
    };
  }, []);

  return (
    <FlyToCartContext.Provider value={{ fly, registerTarget }}>
      {children}
    </FlyToCartContext.Provider>
  );
}

export function useFlyToCart(): FlyToCartApi {
  return (
    useContext(FlyToCartContext) ?? {
      fly: () => {},
      registerTarget: () => {},
    }
  );
}
