import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/site-footer";
import { ENGINEERING_PATHWAY, COURSE_LIBRARY, getDepartment } from "@/lib/academic-catalog";

export const metadata: Metadata = { title: "Engineering Pathway" };

function label(id: string) { return COURSE_LIBRARY.find((c) => c.id === id)?.label ?? id; }
function pilotLink(id: string) {
  const live = ["english","mathematics","biology","chemistry","physics"].includes(id);
  if (id === "mathematics" || id === "engineering-mathematics") return { href: "/learn/mathematics", live: true, label: label(id) };
  if (id === "chemistry") return { href: "/learn/chemistry", live: true, label: label(id) };
  if (id === "physics") return { href: null, live: false, label: `${label(id)} (catalogued; pilot lesson not yet seeded)` };
  return { href: live ? `/learn/${id}` : null, live, label: label(id) };
}

export default function EngineeringCatalogPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container-shell py-10 sm:py-14">
        <p className="np-kicker np-kicker-red">Faculty of Engineering</p>
        <h1 className="mt-4 font-serif text-[clamp(2rem,4.8vw,3.8rem)] font-bold leading-[0.98] tracking-[-0.04em] text-foreground">Engineering pathway</h1>
        <p className="mt-4 max-w-3xl text-[16px] leading-[1.8] text-foreground-muted">A realistic, adaptable example for engineering students. Actual course requirements depend on institution and programme. This pathway shows the structure NORTH uses: foundation → core → specialization.</p>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <div className="surface-card p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground-subtle">Foundation</p>
            <ul className="mt-4 space-y-2">{ENGINEERING_PATHWAY.foundation.map((id) => { const p = pilotLink(id); return <li key={id} className="text-[14px] text-foreground-muted">{p.href ? <Link className="text-north-red hover:underline" href={p.href}>{p.label}</Link> : p.label}</li>; })}</ul>
          </div>
          <div className="surface-card p-6 lg:col-span-2">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-foreground-subtle">Engineering core</p>
            <div className="mt-4 flex flex-wrap gap-2">{ENGINEERING_PATHWAY.core.map((id) => { const p = pilotLink(id); return p.href ? <Link key={id} href={p.href} className="rounded-full border border-[#b9dacb] bg-[#eff8f4] px-3 py-1.5 text-[12px] font-medium text-[#175c40]">{label(id)}</Link> : <span key={id} className="rounded-full border border-border bg-white px-3 py-1.5 text-[12px] text-foreground-muted">{label(id)}</span>; })}</div>
          </div>
        </div>

        <div className="mt-10">
          <h2 className="font-serif text-[2rem] font-bold tracking-[-0.03em] text-foreground">Specializations</h2>
          <p className="mt-2 text-[14px] leading-[1.7] text-foreground-muted">Students see the courses relevant to their department/programme, not every engineering course.</p>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {ENGINEERING_PATHWAY.specializations.map((spec) => {
              const dept = getDepartment("engineering", spec.id);
              return (
                <div key={spec.id} className="surface-card p-6">
                  <p className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">{spec.label}</p>
                  {dept && <p className="mt-1 text-[12px] text-foreground-subtle">Programme example: {dept.programmes[0]?.label}</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {spec.courses.map((id) => <span key={id} className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-[12px] text-foreground-muted">{label(id)}</span>)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 rounded-[28px] border border-[#c81e2a]/15 bg-white p-6">
          <p className="text-[14px] font-semibold text-foreground">For JAMB engineering candidates</p>
          <p className="mt-2 text-[14px] leading-[1.75] text-foreground-muted">Recommended JAMB combination: English (compulsory), Mathematics, Physics, Chemistry. NORTH currently has pilot interactive lessons for Mathematics and Chemistry; Physics is catalogued but not yet seeded as interactive pilot content.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/preview/onboarding" className="np-btn np-btn-primary">Set up JAMB profile</Link>
            <Link href="/learn/mathematics" className="np-btn np-btn-outline">Open Mathematics</Link>
            <Link href="/learn/chemistry" className="np-btn np-btn-outline">Open Chemistry</Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
