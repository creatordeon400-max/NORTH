import type { Metadata } from "next";
import { PreviewFooter } from "@/components/preview/preview-footer";
import { PreviewHeader } from "@/components/preview/preview-header";
import { assertPreviewMode } from "./preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Student preview",
    template: "%s | NORTH Preview",
  },
};

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  assertPreviewMode();

  return (
    <div className="flex flex-1 flex-col bg-white text-[#1d1d1f]">
      <PreviewHeader />
      <div className="flex-1">{children}</div>
      <PreviewFooter />
    </div>
  );
}
