import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Higgsfield AI's own app icon (S-mark), not a redrawn silhouette -- unlike
// the other monochrome icons in this set, this renders the real logo asset.
export function Higgsfield({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  return (
    <Image
      src="/icons/higgsfield.png"
      alt=""
      width={px}
      height={px}
      className={className}
    />
  );
}
