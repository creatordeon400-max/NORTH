import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { getCurrentSession, normalizeRole } from "@/modules/identity";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await getCurrentSession();
  if (!session) {
    // Preserve the intended destination for the sign-in flow's safe-redirect handling.
    redirect("/sign-in?redirect=%2Faccount");
  }
  const user = session.user;

  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-16">
        <p className="eyebrow">Account</p>
        <h1 className="mt-4 font-serif text-4xl font-bold tracking-[-0.03em] text-foreground">
          Your NORTH account
        </h1>
        <dl className="mt-8 grid max-w-xl gap-4 rounded-3xl border border-border bg-surface p-6 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-foreground-muted">Name</dt>
            <dd className="font-semibold text-foreground">{user.name}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-foreground-muted">Email</dt>
            <dd className="font-semibold text-foreground">{user.email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-foreground-muted">Role</dt>
            <dd className="font-semibold text-foreground">{normalizeRole(user.role)}</dd>
          </div>
        </dl>
      </div>
      <SiteFooter />
    </div>
  );
}
