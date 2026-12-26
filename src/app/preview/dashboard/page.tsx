import type { Metadata } from "next";
import { DashboardView } from "@/components/preview/dashboard-view";
import { listSubjectSummaries } from "@/modules/learning";
import { assertPreviewMode } from "../preview-mode";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Dashboard" };

export default async function PreviewDashboardPage() {
  assertPreviewMode();
  const subjects = await listSubjectSummaries();

  return <DashboardView subjects={subjects} />;
}
