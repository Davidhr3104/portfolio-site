import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Gemini's own gradient mark, not a redrawn silhouette -- a single-fill
// SVG can't reproduce its blue/violet gradient, so this renders the real logo.
// Rendered ~40% larger than the requested size: the mark's thin four-point
// star has a lot of transparent padding baked into the source asset, so at
// the same box size as the other (denser) brand marks it reads as a faint
// smudge next to them -- this closes that gap without breaking the row's
// shared alignment (the wrapper still occupies the requested box).
export function GeminiLogo({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  const renderPx = Math.round(px * 1.4);
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: px,
        height: px,
      }}
    >
      <Image src="/icons/gemini.png" alt="" width={renderPx} height={renderPx} />
    </span>
  );
}
