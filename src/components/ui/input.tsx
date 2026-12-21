import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helper?: string;
};

export function Input({
  className,
  label,
  error,
  helper,
  id,
  ...props
}: InputProps) {
  const inputId = id || "input";
  const hasError = !!error;

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label
          htmlFor={inputId}
          className="text-caption font-medium text-foreground"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={[
          "flex w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm placeholder:text-foreground-subtle/70 transition-all duration-200",
          "focus:outline-none focus:ring-2 focus:ring-north-red focus:border-transparent focus:shadow-glow",
          "disabled:bg-surface-muted disabled:text-foreground-muted disabled:cursor-not-allowed",
          hasError ? "border-north-red-deep" : "border-border",
          className,
        ].filter(Boolean).join(" ")}
        aria-invalid={hasError || undefined}
        aria-describedby={error ? `${inputId}-error` : helper ? `${inputId}-helper` : undefined}
        {...props}
      />
      {error && (
        <p id={`${inputId}-error`} className="text-xs font-medium text-north-red-deep" role="alert">
          {error}
        </p>
      )}
      {helper && !error && (
        <p id={`${inputId}-helper`} className="text-xs text-foreground-muted">
          {helper}
        </p>
      )}
    </div>
  );
}
