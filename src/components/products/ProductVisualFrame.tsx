import Image from "next/image";
import { assetPath } from "@/lib/utils/paths";

interface ProductVisualFrameProps {
  imageUrl?: string;
  alt: string;
  productName: string;
  categoryName?: string;
  sku?: string;
  size?: string;
  priority?: boolean;
  className?: string;
}

export function ProductVisualFrame({
  imageUrl,
  alt,
  productName,
  categoryName,
  sku,
  size,
  priority = false,
  className = "",
}: ProductVisualFrameProps) {
  if (imageUrl) {
    return (
      <Image
        src={assetPath(imageUrl)}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        className={`object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col justify-between bg-[var(--color-bg-secondary)] p-5 text-left ${className}`}
    >
      <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-slate-dark)]">
        <span className="truncate">{categoryName || "Skincare"}</span>
        {size && <span className="shrink-0 text-[#121212]">{size}</span>}
      </div>

      <div className="my-auto py-3">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.22em] text-[#121212]/40">
          HYPHEN
        </p>
        <p className="mt-2 line-clamp-3 font-display text-sm font-medium leading-snug text-[#121212]">
          {productName}
        </p>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-2.5 text-[10px] text-[var(--color-ink-muted)]">
        {sku && <p className="font-mono">SKU: {sku}</p>}
        <p className="mt-0.5 uppercase tracking-wider">
          Official image pending rights clearance
        </p>
      </div>
    </div>
  );
}
