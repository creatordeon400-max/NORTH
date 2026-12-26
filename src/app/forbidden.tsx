import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Access denied" };

export default function Forbidden() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-16">
        <p className="eyebrow">403 · Access denied</p>
        <h1 className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-foreground">
          You don&apos;t have access to this page.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-8 text-foreground-muted">
          This area is limited to specific NORTH roles. If you believe you should have access,
          sign in with the right account or return to your dashboard.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn-primary">
            Back to home
          </Link>
          <Link href="/dashboard" className="btn-secondary">
            Go to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
