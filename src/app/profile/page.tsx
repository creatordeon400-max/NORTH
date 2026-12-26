import type { Metadata } from "next";
import { ProfileView } from "@/components/student/profile-view";
import { listSubjectSummaries } from "@/modules/learning";
import { loadAccountProfile } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [subjects, account] = await Promise.all([listSubjectSummaries(), loadAccountProfile()]);
  return <ProfileView subjects={subjects} account={account} />;
}
