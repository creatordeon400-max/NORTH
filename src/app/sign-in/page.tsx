import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { getCurrentSession } from "@/modules/identity";
import { resolveSafeRedirectTarget } from "@/lib/safe-redirect";
import { SignInForm } from "./SignInForm";

export const metadata: Metadata = { title: "Sign in" };

type SignInPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const rawRedirect = params.redirect;
  const redirectTo = resolveSafeRedirectTarget(
    typeof rawRedirect === "string" ? rawRedirect : null,
    "/account",
  );

  const session = await getCurrentSession();
  if (session) {
    redirect(redirectTo);
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-16">
        <p className="eyebrow">Account</p>
        <h1 className="mt-4 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-[-0.035em] text-foreground">
          Sign in
        </h1>
        <p className="mt-4 max-w-xl text-base leading-8 text-foreground-muted">
          Enter your email and password to access your account. New account creation is
          closed; registration remains disabled.
        </p>
        <div className="mt-8 max-w-xl">
          <SignInForm redirectTo={redirectTo} />
        </div>
        <p className="mt-4 max-w-xl text-sm leading-6 text-foreground-muted">
          Forgot your password? Password recovery is not available yet.
        </p>
        <Link href="/" className="btn-secondary mt-8 inline-flex">
          Back to home
        </Link>
      </div>
      <SiteFooter />
    </div>
  );
}
