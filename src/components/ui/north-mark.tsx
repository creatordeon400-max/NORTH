export type NorthMarkProps = {
  className?: string;
  variant?: "default" | "light" | "dark" | "mono";
};

/**
 * NORTH secondary symbol — ascending "N" with diagonal trajectory and North star.
 * Flat vector mark for red, light, dark and mono surfaces. The primary brand
 * character mark is NovaMark (Nova mascot) in `logo.tsx`.
 */
export function NorthMark({ className, variant = "default" }: NorthMarkProps) {
  const isLight = variant === "light";
  const isDark = variant === "dark";
  const isMono = variant === "mono";

  const background = isLight ? "#ffffff" : isDark || isMono ? "#1d1d1f" : "#c81e2a";
  const letter = isLight ? "#1d1d1f" : "#ffffff";
  const accent = isMono ? letter : isLight || isDark ? "#c81e2a" : "#ffffff";
  const star = isLight ? "#c81e2a" : "#ffffff";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        width="64"
        height="64"
        rx="18"
        fill={background}
        stroke={isLight ? "#d6d6d6" : isMono ? "#3a3a3e" : undefined}
        strokeWidth={isLight || isMono ? 1.5 : undefined}
      />
      <path
        d="M15 47V22h8.6l13.2 17.6V22h7.6v25h-8.4L22.6 29.4V47H15Z"
        fill={letter}
      />
      {!isMono && (
        <path
          d="M25.5 47C31.5 39.2 38.2 32.8 46.8 27.6C39.2 34.4 33.4 40.4 29.2 47H25.5Z"
          fill={background}
        />
      )}
      <path
        d="M24.2 47C30.8 38.5 38.5 31.6 49 26.2C41.2 32.6 35.1 39.2 30.8 47H24.2Z"
        fill={accent}
      />
      <path
        d="M45 10L47.1 15.9L53 18L47.1 20.1L45 26L42.9 20.1L37 18L42.9 15.9L45 10Z"
        fill={star}
      />
    </svg>
  );
}
