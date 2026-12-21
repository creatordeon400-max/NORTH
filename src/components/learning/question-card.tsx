"use client";

type Question = {
  id: string;
  prompt: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation: string;
  hint: string;
};

type QuestionCardProps = {
  question: Question;
  selectedOptionId: string | null;
  showFeedback: boolean;
  onOptionSelect: (questionId: string, optionId: string, isCorrect: boolean) => void;
};

const OPTION_LETTERS = ["A", "B", "C", "D"];

export function QuestionCard({
  question,
  selectedOptionId,
  showFeedback,
  onOptionSelect,
}: QuestionCardProps) {
  const isAnswered = selectedOptionId !== null;

  return (
    <div className="space-y-6">
      <div>
        <p className="north-micro text-foreground-subtle">Question</p>
        <div
          className="mt-3 font-serif text-2xl font-bold leading-snug tracking-[-0.02em] text-foreground [&_strong]:text-north-red sm:text-[2rem]"
          dangerouslySetInnerHTML={{ __html: question.prompt }}
        />
      </div>

      <div className="space-y-3" role="group" aria-label="Answer options">
        {question.options.map((option, index) => {
          const isSelected = selectedOptionId === option.id;
          const showResult = showFeedback && isAnswered;
          const isCorrectOption = option.isCorrect;

          let state: "default" | "correct" | "incorrect" | "dim" = "default";
          if (showResult) {
            if (isCorrectOption) state = "correct";
            else if (isSelected) state = "incorrect";
            else state = "dim";
          }

          const letter = OPTION_LETTERS[index] ?? String(index + 1);

          return (
            <button
              key={option.id}
              type="button"
              disabled={isAnswered}
              aria-pressed={isSelected || undefined}
              aria-label={`Option ${letter}: ${option.text}`}
              onClick={() =>
                !isAnswered && onOptionSelect(question.id, option.id, option.isCorrect)
              }
              className={[
                "group flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition-all duration-200 sm:px-5",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-north-red focus-visible:ring-offset-2",
                "disabled:cursor-default",
                state === "correct"
                  ? "border-success/30 bg-success-soft"
                  : state === "incorrect"
                  ? "border-danger/30 bg-danger-soft"
                  : state === "dim"
                  ? "border-border bg-surface opacity-60"
                  : "border-border bg-surface hover:border-north-red/35 hover:bg-paper/60 hover:shadow-sm",
              ].join(" ")}
            >
              <span
                className={[
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold transition-colors",
                  state === "correct"
                    ? "border-success bg-success text-white"
                    : state === "incorrect"
                    ? "border-danger bg-danger text-white"
                    : state === "dim"
                    ? "border-border bg-surface-muted text-foreground-subtle"
                    : "border-border bg-paper text-foreground-muted group-hover:border-north-red/30 group-hover:text-north-red",
                ].join(" ")}
                aria-hidden="true"
              >
                {letter}
              </span>

              <span
                className={[
                  "flex-1 text-sm font-medium leading-6 sm:text-base",
                  state === "correct"
                    ? "text-success"
                    : state === "incorrect"
                    ? "text-danger"
                    : "text-foreground",
                ].join(" ")}
              >
                {option.text}
              </span>

              {showResult && isCorrectOption && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-success uppercase">
                  <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M5 13l4 4L19 7" />
                  </svg>
                  Correct
                </span>
              )}

              {showResult && isSelected && !isCorrectOption && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-[10px] font-bold tracking-wide text-danger uppercase">
                  <svg className="h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Not quite
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
