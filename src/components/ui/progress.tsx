import type { HTMLAttributes } from "react";

type ProgressProps = HTMLAttributes<HTMLDivElement> & {
  value: number;
  max?: number;
  label?: string;
  size?: "sm" | "md";
  variant?: "default" | "english" | "mathematics" | "biology" | "chemistry";
};

const sizeStyles: Record<NonNullable<ProgressProps["size"]>, string> = {
  sm: "h-2",
  md: "h-3",
};

const variantColors: Record<
  NonNullable<ProgressProps["variant"]>,
  string
> = {
  default: "bg-north-red",
  english: "bg-subject-english",
  mathematics: "bg-subject-mathematics",
  biology: "bg-subject-biology",
  chemistry: "bg-subject-chemistry",
};

export function Progress({
  className,
  value,
  max = 100,
  label,
  size = "md",
  variant = "default",
  ...props
}: ProgressProps) {
  const resolvedSize: NonNullable<ProgressProps["size"]> = size ?? "md";
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const barColor = variantColors[variant ?? "default"];

  return (
    <div
      className={["flex flex-col gap-3", className].filter(Boolean).join(" ")}
      {...props}
    >
      {label && (
        <div className="flex items-center justify-between">
          <span className="text-caption font-medium text-foreground">{label}</span>
          <span className="text-caption font-medium text-foreground-muted">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        className={[
          "overflow-hidden rounded-full bg-surface-muted border border-border",
          sizeStyles[resolvedSize],
        ].filter(Boolean).join(" ")}
      >
        <div
          className={`h-full ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
