import Image from "next/image";
import type { IconBaseProps } from "react-icons";

// Slack's own multicolor mark, not a redrawn silhouette -- a single-fill
// SVG can't reproduce its four brand colors, so this renders the real logo.
export function SlackLogo({ size = 14, className }: IconBaseProps) {
  const px = typeof size === "string" ? parseInt(size, 10) : size;
  return (
    <Image
      src="/icons/slack.png"
      alt=""
      width={px}
      height={px}
      className={className}
    />
  );
}
