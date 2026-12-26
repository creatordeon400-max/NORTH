import Image from "next/image";

export type NovaMarkProps = {
  size?: number;
  alt?: string;
  className?: string;
  variant?: "color" | "dark" | "mono";
};

/**
 * Nova — NORTH's primary character logo mark.
 * A small, friendly young Black female mascot (red ribbon, subtle red glasses,
 * cream collar) inside a NORTH-red rounded tile. Recognisable at favicon size.
 */
export function NovaMark({
  size = 36,
  alt = "",
  className,
  variant = "color",
}: NovaMarkProps) {
  const src =
    variant === "mono"
      ? "/brand/nova-mark-mono.svg"
      : variant === "dark"
        ? "/brand/nova-mark-dark.svg"
        : "/brand/nova-mark.svg";
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={className}
      priority={size >= 48}
    />
  );
}

/** Backward-compatible alias used across the app. */
export const Logo = NovaMark;
