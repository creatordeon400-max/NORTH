export default function PreviewLoading() {
  return (
    <div className="bg-white" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading preview…</span>
      <section className="np-shell pb-10 pt-10 sm:pb-14 sm:pt-14">
        <div className="h-3 w-32 animate-pulse rounded-full bg-[#e6e6e8]" />
        <div className="mt-6 h-10 w-full max-w-[520px] animate-pulse rounded-full bg-[#f5f5f7] sm:h-12" />
        <div className="mt-4 h-4 w-full max-w-[620px] animate-pulse rounded-full bg-[#fafafc]" />
        <div className="mt-2 h-4 w-2/3 max-w-[440px] animate-pulse rounded-full bg-[#fafafc]" />
      </section>
      <section className="bg-[#f5f5f7] py-12 sm:py-16">
        <div className="np-shell grid gap-5 md:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="min-h-[240px] rounded-[28px] border border-[#e6e6e8] bg-white p-7"
            >
              <div className="h-10 w-10 animate-pulse rounded-full bg-[#f5f5f7]" />
              <div className="mt-6 h-6 w-1/2 animate-pulse rounded-full bg-[#f5f5f7]" />
              <div className="mt-3 h-4 w-4/5 animate-pulse rounded-full bg-[#fafafc]" />
              <div className="mt-2 h-4 w-3/5 animate-pulse rounded-full bg-[#fafafc]" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
