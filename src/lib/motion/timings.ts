export const MOTION_TIMINGS = {
  instant: 0.12,
  micro: 0.2,
  fast: 0.35,
  standard: 0.55,
  slow: 0.85,
  cinematic: 1.15,
} as const;

export const MOTION_EASINGS = {
  uiOut: "power2.out",
  editorialReveal: "power3.out",
  productSettle: "expo.out",
  drawerSlide: "power4.out",
} as const;
