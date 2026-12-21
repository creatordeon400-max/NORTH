"use client";

type FeedbackPanelProps = {
  isCorrect: boolean;
  explanation: string;
  hint?: string;
};

export function FeedbackPanel({ isCorrect, explanation, hint }: FeedbackPanelProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "overflow-hidden rounded-2xl border p-5 sm:p-6",
        isCorrect ? "border-success/20 bg-success-soft/60" : "border-danger/20 bg-danger-soft/60",
      ].join(" ")}
    >
      <div className="flex items-start gap-4">
        <div
          className={[
            "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            isCorrect ? "bg-success text-white" : "bg-danger text-white",
          ].join(" ")}
        >
          {isCorrect ? (
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
            </svg>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className={`text-sm font-bold ${isCorrect ? "text-success" : "text-danger"}`}>
            {isCorrect ? "Correct. Nicely done." : "Not quite. Hereâ€™s why."}
          </p>
          <div
            className="mt-2 text-sm leading-7 text-foreground [&_strong]:font-semibold [&_strong]:text-foreground"
            dangerouslySetInnerHTML={{ __html: explanation }}
          />
          {!isCorrect && hint && (
            <div className="mt-4 flex gap-3 rounded-xl bg-surface/80 px-4 py-3">
              <span className="mt-0.5 shrink-0 text-north-red" aria-hidden="true">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-1m0-3a3 3 0 10-3-3m3 3v1m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z"/></svg>
              </span>
              <p className="text-xs leading-6 text-foreground-muted">
                <span className="font-semibold text-foreground">Hint:</span> {hint}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
