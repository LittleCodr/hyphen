"use client";

import { type ReactNode } from "react";

/**
 * Skeleton handoff — the shimmer itself resolves into the content, so there is
 * no hard swap between placeholder and real data.
 */
export function SkeletonHandoff({
  loading,
  skeleton,
  children,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative" aria-busy={loading} aria-live="polite">
      {loading ? (
        <div className="skeleton-exit">{skeleton}</div>
      ) : (
        <div className="skeleton-handoff">{children}</div>
      )}
    </div>
  );
}

export function SkeletonBlock({
  className = "",
  radius = "var(--radius-md)",
}: {
  className?: string;
  radius?: string;
}) {
  return (
    <div className={`skeleton ${className}`} style={{ borderRadius: radius }} />
  );
}

/** Matches ProductCard's shape so the grid never reflows on load. */
export function ProductCardSkeleton() {
  return (
    <div className="card-outer">
      <SkeletonBlock className="aspect-[4/5] w-full card-inner" />
      <div className="space-y-2 pt-3">
        <SkeletonBlock className="h-3 w-2/3" radius="var(--radius-xs)" />
        <SkeletonBlock className="h-3 w-1/3" radius="var(--radius-xs)" />
      </div>
    </div>
  );
}
