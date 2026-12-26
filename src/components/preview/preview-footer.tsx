import { NorthMark } from "@/components/ui/north-mark";

export function PreviewFooter() {
  return (
    <footer className="border-t border-[#d6d6d6] bg-[#f5f5f7]">
      <div className="np-shell flex flex-col gap-3 py-8 text-[12px] leading-[1.5] tracking-[-0.01em] text-[#707070] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <NorthMark className="h-6 w-6" />
          <span className="font-medium text-[#1d1d1f]">NORTH · Beyond Learning</span>
        </div>
        <p className="max-w-[560px] sm:text-right">
          Development preview. Read-only against the database: no real accounts, grades or
          server-side progress are created.
        </p>
      </div>
    </footer>
  );
}
