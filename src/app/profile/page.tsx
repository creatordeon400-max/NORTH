import type { Metadata } from "next";
import { ProfileView } from "@/components/student/profile-view";
import { listSubjectSummaries } from "@/modules/learning";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const subjects = await listSubjectSummaries();
  return <ProfileView subjects={subjects} />;
}
