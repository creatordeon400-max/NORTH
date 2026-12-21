import type { HTMLAttributes } from "react";

type BadgeVariant =
  | "default"
  | "english"
  | "mathematics"
  | "biology"
  | "chemistry"
  | "success"
  | "neutral";

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: BadgeVariant;
};

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-north-red-soft text-north-red border border-north-red/30",
  english: "bg-subject-english-soft text-subject-english border border-subject-english/30",
  mathematics:
    "bg-subject-mathematics-soft text-subject-mathematics border border-subject-mathematics/30",
  biology: "bg-subject-biology-soft text-subject-biology border border-subject-biology/30",
  chemistry:
    "bg-subject-chemistry-soft text-subject-chemistry border border-subject-chemistry/30",
  success: "bg-success-soft text-success border border-success/25",
  neutral: "bg-surface-muted text-foreground-muted border border-border",
};

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold border transition-all duration-200",
        variantStyles[variant],
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </span>
  );
}
