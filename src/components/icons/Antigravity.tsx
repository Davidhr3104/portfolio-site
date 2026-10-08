import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Antigravity's own gradient mark, not a redrawn silhouette -- a single-fill
// SVG can't reproduce its rainbow-to-blue gradient, so this renders the real logo.
export function Antigravity({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  return (
    <Image
      src="/icons/antigravity.png"
      alt=""
      width={px}
      height={px}
      className={className}
    />
  );
}
