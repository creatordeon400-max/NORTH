import type { Metadata } from "next";

/* eslint-disable @next/next/no-img-element -- static local SVG comparison needs exact pixel-size rendering */
export const metadata: Metadata = { title: "NORTH App Icon Directions" };

const concepts = [
  { id:"1", name:"NORTH Monogram", file:"/brand/icon-concepts/direction-1-north-monogram.svg", desc:"A bold NORTH/N symbol with a north-star apex and grounded baseline. Pure identity mark, no mascot portrait.", strengths:["Very recognizable","Scales to 16px","Professional/tech-grade"], risks:["Less warm/character-led"] },
  { id:"2", name:"Nova Transformation", file:"/brand/icon-concepts/direction-2-nova-transformation.svg", desc:"An abstract rising path over an open book with a Nova star and orbit. Represents learning, transformation and direction.", strengths:["Meaningful story","Distinctive silhouette","Feels educational + modern"], risks:["Slightly more detail at tiny sizes"] },
  { id:"3", name:"Nova Compass", file:"/brand/icon-concepts/direction-3-nova-compass.svg", desc:"A compass medallion combining NORTH red, a north star, simplified glasses/ribbon cues, and an N path. Mascot-inspired without portrait detail.", strengths:["Mascot cue + identity","Friendly but premium","Strong brand ownership"], risks:["Needs careful small-size tuning"] },
];
const sizes = [16,32,48,64,128,192,512];

export default function IconDirectionsPage() {
  return (
    <main className="min-h-screen bg-[#fafafc] text-[#1d1d1f]">
      <div className="mx-auto max-w-[1320px] px-6 py-12">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#c81e2a] uppercase">Task 15 · App Icon Redesign</p>
        <h1 className="mt-3 font-serif text-[clamp(2rem,4.5vw,3.5rem)] font-bold tracking-[-0.04em]">Three icon directions</h1>
        <p className="mt-4 max-w-[760px] text-[16px] leading-[1.7] text-[#6e6e73]">Original SVG directions. No mascot portrait resize. Nova remains the official mascot; the app icon is a simplified brand symbol.</p>
        <div className="mt-10 grid gap-6 xl:grid-cols-3">
          {concepts.map((c) => (
            <article key={c.id} className="rounded-[28px] border border-[#e6e6e8] bg-white p-6">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#c81e2a] uppercase">Direction {c.id}</p>
              <h2 className="mt-2 font-serif text-[30px] font-bold tracking-[-0.03em]">{c.name}</h2>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="flex items-center justify-center rounded-[24px] bg-[#f5f5f7] p-6"><img src={c.file} alt={c.name} width={180} height={180} className="h-[180px] w-[180px] rounded-[40px] shadow-[0_8px_24px_rgba(29,29,31,0.12)]" /></div>
                <div className="flex items-center justify-center rounded-[24px] bg-[#1d1d1f] p-6"><img src={c.file} alt="" width={180} height={180} className="h-[180px] w-[180px] rounded-[40px]" /></div>
              </div>
              <div className="mt-5 rounded-[20px] bg-[#fafafc] p-4">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-[#86868b] uppercase">Real-size check</p>
                <div className="mt-3 flex flex-wrap items-end gap-4">
                  {sizes.map((s) => (
                    <div key={s} className="flex flex-col items-center gap-2">
                      <img src={c.file} alt="" width={s} height={s} style={{ width: s, height: s, borderRadius: Math.max(4, Math.round(s * 0.22)) }} className="shadow-[0_1px_2px_rgba(29,29,31,0.12)]" />
                      <span className="text-[10px] tabular-nums text-[#86868b]">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-5 text-[14px] leading-[1.75] text-[#424245]">{c.desc}</p>
              <div className="mt-4 grid grid-cols-2 gap-4 text-[12px] leading-[1.6] text-[#6e6e73]">
                <div><p className="font-semibold text-[#1d1d1f]">Strengths</p><ul className="mt-2 space-y-1">{c.strengths.map((s)=><li key={s}>• {s}</li>)}</ul></div>
                <div><p className="font-semibold text-[#1d1d1f]">Risks</p><ul className="mt-2 space-y-1">{c.risks.map((s)=><li key={s}>• {s}</li>)}</ul></div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-[28px] border border-[#c81e2a]/20 bg-white p-6 sm:p-8">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#c81e2a] uppercase">Evaluation</p>
          <h2 className="mt-2 font-serif text-[28px] font-bold tracking-[-0.03em]">Recommended: Direction 1 (primary) + Direction 2 story for product visuals</h2>
          <p className="mt-4 max-w-[960px] text-[15px] leading-[1.8] text-[#424245]">Direction 1 is the most reliable app icon: clean N + north-star reads instantly at 16px and feels global/professional. Direction 2 carries the best “transformation/learning” story but has more small-size detail. Direction 3 is warm and ownable but busier than needed for an app icon. Final implementation will use Direction 1, with mask-safe padding and favicon-optimized variant; Nova remains mascot/character identity.</p>
        </div>
      </div>
    </main>
  );
}
