import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Python's own two-tone mark, not a redrawn silhouette -- a single-fill
// SVG can't reproduce its blue/yellow gradient, so this renders the real logo.
export function PythonLogo({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  return (
    <Image
      src="/icons/python.png"
      alt=""
      width={px}
      height={px}
      className={className}
    />
  );
}
