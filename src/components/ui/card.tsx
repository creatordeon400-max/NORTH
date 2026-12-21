import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: "none" | "sm" | "md" | "lg" | "xl";
  bordered?: boolean;
  elevated?: boolean;
};

const paddingStyles: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
  xl: "p-10",
};

export function Card({
  className,
  padding = "md",
  bordered = true,
  elevated = false,
  children,
  ...props
}: CardProps) {
  const resolvedPadding: NonNullable<CardProps["padding"]> = padding ?? "md";

  return (
    <div
      className={[
        "rounded-2xl bg-surface transition-all duration-200",
        bordered ? "border border-border" : "",
        elevated ? "shadow-card" : "shadow-soft",
        "hover:shadow-card",
        paddingStyles[resolvedPadding],
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

type CardHeaderProps = HTMLAttributes<HTMLDivElement>;

export function CardHeader({ className, children, ...props }: CardHeaderProps) {
  return (
    <div
      className={["flex flex-col gap-2 mb-6", className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

type CardTitleProps = HTMLAttributes<HTMLHeadingElement>;

export function CardTitle({ className, children, ...props }: CardTitleProps) {
  return (
    <h3
      className={[
        "text-heading-lg font-serif tracking-[-0.02em] text-foreground",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </h3>
  );
}

type CardDescriptionProps = HTMLAttributes<HTMLParagraphElement>;

export function CardDescription({
  className,
  children,
  ...props
}: CardDescriptionProps) {
  return (
    <p
      className={[
        "text-body-sm leading-7 text-foreground-muted",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </p>
  );
}

type CardBodyProps = HTMLAttributes<HTMLDivElement>;

export function CardBody({ className, children, ...props }: CardBodyProps) {
  return (
    <div
      className={["flex flex-col gap-5", className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}

type CardFooterProps = HTMLAttributes<HTMLDivElement>;

export function CardFooter({ className, children, ...props }: CardFooterProps) {
  return (
    <div
      className={[
        "flex items-center justify-between gap-3 pt-6 border-t border-border/40",
        className,
      ].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
    </div>
  );
}
