import type { Metadata } from "next";
import Link from "next/link";
import { EDUCATION_STAGES, ACADEMIC_FIELDS, FACULTIES } from "@/lib/academic-catalog";

export const metadata: Metadata = {
  title: "Academic Catalog",
  description: "Explore NORTH's global academic catalog: education stages, faculties, departments, programmes, and course pathways.",
};

export default function CatalogPage() {
  return (
    <main className="min-h-screen bg-[#fafafc] text-[#1d1d1f]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
        <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#86868b]">Academic catalog</p>
        <h1 className="mt-4 max-w-4xl text-[clamp(2rem,5vw,4.25rem)] font-semibold leading-[0.96] tracking-[-0.05em]">Built for every stage of learning.</h1>
        <p className="mt-6 max-w-3xl text-[17px] leading-[1.7] text-[#6e6e73]">
          NORTH is expanding beyond a single exam flow into a global academic system. This catalog is a planning-and-discovery view: it shows the pathway structure NORTH supports, while seeded interactive lessons remain the JAMB pilot (Mathematics and Chemistry).
        </p>
        <section className="mt-14">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#86868b]">Education stages</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {EDUCATION_STAGES.map((s) => (
              <div key={s.id} className="rounded-[24px] border border-[#e6e6e8] bg-white p-6">
                <p className="text-[18px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">{s.label}</p>
                <p className="mt-2 text-[14px] leading-[1.7] text-[#6e6e73]">{s.description}</p>
                {s.supportsJamb ? <p className="mt-4 text-[12px] font-medium text-[#c81e2a]">JAMB pilot support available</p> : <p className="mt-4 text-[12px] text-[#86868b]">Catalog structure (interactive content planned)</p>}
              </div>
            ))}
          </div>
        </section>
        <section className="mt-16">
          <div>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#86868b]">Faculties &amp; fields</h2>
            <p className="mt-3 max-w-2xl text-[14px] leading-[1.7] text-[#6e6e73]">A student selects a field, department, and programme. The catalog maps programmes to recommended study environments.</p>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {FACULTIES.map((faculty) => (
              <article key={faculty.id} className="rounded-[24px] border border-[#e6e6e8] bg-white p-6">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#86868b]">{ACADEMIC_FIELDS.find((f) => f.id === faculty.fieldId)?.label}</p>
                <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.03em] text-[#1d1d1f]">{faculty.label}</h3>
                <div className="mt-5 space-y-4">
                  {faculty.departments.map((dept) => (
                    <div key={dept.id} className="border-t border-[#f0f0f2] pt-4">
                      <p className="text-[15px] font-medium text-[#1d1d1f]">{dept.label}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {dept.programmes.map((pr) => (
                          <span key={pr.id} className="rounded-full bg-[#f5f5f7] px-3 py-1 text-[11px] text-[#515154]">{pr.label}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {faculty.id === "engineering" ? (
                  <Link href="/catalog/engineering" className="mt-5 inline-flex text-[13px] font-medium text-[#c81e2a] hover:underline">Open Engineering pathway →</Link>
                ) : null}
              </article>
            ))}
          </div>
        </section>
        <section className="mt-16 rounded-[28px] border border-[#e6e6e8] bg-white p-8">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-[#1d1d1f]">Pilot learning environment</h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-[1.75] text-[#6e6e73]">The live, DB-backed learning pilot currently covers JAMB Mathematics and Chemistry. Use the catalog to understand the wider pathway; use Learn for real seeded lesson delivery and server-side grading.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/preview/onboarding" className="rounded-full bg-[#c81e2a] px-5 py-3 text-[13px] font-medium text-white">Set up your pathway</Link>
            <Link href="/learn" className="rounded-full border border-[#d8d8dc] px-5 py-3 text-[13px] font-medium text-[#1d1d1f]">Open Learn</Link>
            <Link href="/dashboard" className="rounded-full border border-[#d8d8dc] px-5 py-3 text-[13px] font-medium text-[#1d1d1f]">Dashboard</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
