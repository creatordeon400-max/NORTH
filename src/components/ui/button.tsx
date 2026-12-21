import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  asChild?: boolean;
  isLoading?: boolean;
  isDisabled?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--gradient-red)] text-white hover:brightness-[1.06] focus:ring-2 focus:ring-north-red focus:ring-offset-2 focus:ring-offset-background shadow-[var(--shadow-glow)] hover:shadow-[0_0_0_1px_rgba(185,28,28,0.14),0_18px_40px_rgba(185,28,28,0.18)]",
  secondary:
    "bg-surface border border-border-strong text-foreground hover:bg-paper hover:border-north-red/40 focus:ring-2 focus:ring-north-red focus:ring-offset-2 focus:ring-offset-surface",
  ghost:
    "text-foreground-muted hover:text-north-red hover:bg-north-red-soft focus:ring-2 focus:ring-north-red focus:ring-offset-2 focus:ring-offset-surface",
  danger:
    "bg-danger text-white hover:bg-danger/90 focus:ring-2 focus:ring-danger focus:ring-offset-2 focus:ring-offset-background shadow-[var(--shadow-glow)]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  isLoading = false,
  isDisabled = false,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const resolvedVariant: ButtonVariant = variant ?? "primary";
  const resolvedSize: ButtonSize = size ?? "md";

  const baseClasses = [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 disabled:opacity-50 disabled:pointer-events-none active:scale-95",
    variantStyles[resolvedVariant],
    sizeStyles[resolvedSize],
    className,
  ].filter(Boolean).join(" ");

  const content = isLoading ? (
    <span className="flex items-center gap-1.5">
      <svg
        className="animate-spin h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <span>Loading</span>
    </span>
  ) : (
    children
  );

  if (asChild) {
    return (
      <span className={baseClasses} {...props}>
        {content}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={isDisabled || isLoading}
      aria-busy={isLoading || undefined}
      className={baseClasses}
      {...props}
    >
      {content}
    </button>
  );
}
