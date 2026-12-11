import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Grok's own app icon (ghost mark), not a redrawn silhouette -- unlike the
// other monochrome icons in this set, this renders the real logo asset.
export function Grok({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  return (
    <Image
      src="/icons/grok.png"
      alt=""
      width={px}
      height={px}
      className={className}
    />
  );
}
