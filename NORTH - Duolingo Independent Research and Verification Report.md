# NORTH — Duolingo Independent Research and Verification Report

*Research-only deliverable. No account created, no subscription purchased, no installation, no file modification. Independent investigation — not derived from any OpenCode report.*

---

## Evidence & Limitations

**Labels:** `[OD]` = official Duolingo documentation/blog/help center; `[TE]` = third-party evidence citing Duolingo pages; `[DO]` = direct observation of fetched official pages; `[AS]` = assumption, explicitly labelled.

**Limitations:**
- `duolingo.com` homepage and `/approach` returned minimal JS-rendered shells, so no rendered UI/screenshots were obtained. I make **no visual claims** (typography, spacing, colour, animation, hierarchy, responsiveness). Structural observations (tabs, path layout) come from text extraction of official help-center articles, not visual inspection.
- Duolingo runs extensive A/B tests; features/limits vary by account, platform, and region. Duolingo itself states "your app may differ."
- Prices are **not published** on duolingo.com; they appear only after sign-in/in-app. All pricing is `[TE]`, labelled as ranges/observations.
- Read-only: no account, no purchase, no installation, no commit.

---

## 1. Executive Summary

Duolingo is a freemium, mobile-first learning app built around a guided **learning path** (units → levels → lessons), heavy gamification (streaks, XP, leagues, gems, quests), and a pacing/limit mechanic (Hearts → Energy) that funnels free users toward Super subscription. **Learning content is identical for free and paid users; payment buys convenience, not new lessons.**

Current state (late 2026):
- **Duolingo Max sunsetting** — no new subscriptions from Nov 2026; Video Call moving into Super.
- **Practice tab free for all** (Feb 18, 2026).
- **Explain My Answer free for all** (Jan 1, 2026).
- **Energy replacing Hearts** for free users (iOS Jul 2025; Android rolling).
- **Duolingo Score** (0–160, CEFR-aligned) launched Oct 2024; major courses now teach through B2 (Score 129) as of Apr 2026.

For NORTH: Duolingo's habit machinery is strong but tuned for engagement/retention and conversion rather than academic mastery. NORTH's pilot subjects (English, Math, Biology, Chemistry) are exam-focused and knowledge-dense — different from Duolingo's communication-goal language model. Adopt the structure (guided path, spaced repetition, mistake review); reject XP-first competition and mistake-punishment pacing as primary motivators for serious academic learning.

---

## 2. Product and Navigation Analysis

### A. Main navigation `[OD]`
Top bar: Course selector (flag), Streak (flame), Shop (gems), Hearts/Energy/Super or Max icon (subscription state), Super Duolingo (manage subscription).

Bottom tabs: Levels/learning path (home), Characters (non-Roman script courses), Practice Hub/tab (barbell), Challenges (XP/Monthly goals), Leaderboard/Leagues, More, Profile, News.

### B. Home and learning path `[OD]`
- **Path:** Linear sequence followed step by step; launched to all Nov 1, 2022, replacing the old "tree."
- **Unit:** Groups levels around a communication goal (e.g., "Use the present tense"). Each unit opens with a **Guidebook** (grammar tips/useful phrases; not all languages).
- **Level:** Circle on the path ≈ 1 crown level of a skill (old screen). ~5 lessons per level. Ring shows progress through lessons.
- **Lesson:** Bite-sized exercise set (speaking, writing, reading, listening).
- **Chests:** Reward chests along path; must be opened to continue; contain gems.
- **Unit trophy:** On completing all levels in a unit; optional **Legendary** trophy per unit (subscribers get unlimited Legendary attempts; Legendary = harder, max 2 mistakes, no word bank).
- **Stories / DuoRadio / Adventures:** Short dialogues, listening episodes, immersive content built into the path (not all languages/courses).

### C. Lessons and units `[OD blog, Duolingo 101 Dec 2024]`
- Units focus on communication goals; vocabulary + grammar to achieve them.
- Exercise difficulty ramps within a unit: recognize a word early → type it yourself later.
- **Placement test** at course start (adaptive; partial credit on mistake severity per 2018 blog).
- **Jump here?** unit test to skip one unit at a time (irreversible).
- New courses re-aligned to communicative goals and CEFR; some extended to B2.

### D. Practice and review `[OD]`
- **Practice tab** now free for all learners on iOS/Android (Feb 18, 2026 blog). Options: **Mistakes** (review previous mistakes), **Words**, **Speak**, **Listen**. Max subscribers can also review Video Call/Roleplay here.
- Practice built into the path; spaced repetition intersperses new and review concepts.
- Review earlier lessons by scrolling back up the path.

### E. Progress and profile `[OD]`
- **Duolingo Score** (Oct 2024): 0–160, like the Duolingo English Test; granular course-progress measure; CEFR-mapped (A1 0–29 … B2 100–129 … C1/C2 130–160). Visible after Unit 1; Spanish/French/English courses; more coming. Max advanced courses cover through B2 (129); nothing teaches past it `[TE whichlanguageapp, Apr 2026]`.
- **XP:** ~10–30 XP per level; also from Ramp Up, Legendary, Practice Hub.
- **Profile tab:** friends/followers, friend updates, statistics, achievements, Settings gear.
- **Streak:** consecutive days completing a lesson; flame icon at top.

### F. Quests and social features `[OD blog + TE]`
- **Daily Quests:** 3/day, reset daily; XP/perfect lessons/practice; each = 1 quest point + chest (gems; gold may include XP boost).
- **Friends Quests:** Weekly (Tue–Sat, 5 days), random mutual-follow pairing, shared goal (combined XP/lessons/perfect lessons), mobile only (not web). Reward: 100 gems + 30 min 2x XP + 5 quest points toward monthly badge. Duolingo cites learners who follow friends are 5.6x more likely to finish course `[TE duoguides]`.
- **Monthly Challenge:** complete target number of quests (typically 20–50, up to 100, personalized by activity) for that month's exclusive badge; badge not earnable later if missed.
- **Leaderboards/Leagues:** weekly XP competition; leagues Bronze→Silver→Gold→Sapphire→Ruby→Emerald→Amethyst→Pearl→Obsidian→Diamond; top 10 promoted, bottom demoted; reset Sunday (device timezone). Requires public profile; <13 no social features; classroom settings can disable.
- **Ramp Up / Match Madness:** timed challenges (iOS/Android) for XP.
- **Characters:** cast (Duo, Lily, Eddy, Lin, etc.) in lessons, Stories, Roleplay, Video Call.

### G. Settings and personalization `[OD]`
- Settings via Profile gear: account, accessibility, notification preferences; opt out of leaderboards and Friends Quests; privacy (public/private) toggles leaderboards/friends.
- Notification settings: practice reminders, leaderboard notifications.
- Placement test, Jump here?, course removal/reset.

---

## 3. Learning Mechanics

| Mechanic | Status | Evidence |
|---|---|---|
| Spaced repetition | Documented | Path ordering "grounded in spaced repetition" `[OD blog May 2022]`; practice built into path |
| Retrieval practice | Documented (implicit) | Exercise types progress recognize → recall/type; speaking/listening/writing/reading |
| Adaptive difficulty | Documented | "right lesson at the right time… adapted level of difficulty based on previous accuracy" `[OD Schools Feb 2025]`; placement test adaptive |
| Immediate corrective feedback | Documented | "Good job!" on correct; Explain My Answer (why answer wrong), free for all Jan 1 2026 `[OD]` |
| Mistake review | Documented | Practice → Mistakes reviews previous mistakes; hearts/energy refill via practice `[OD]` |
| Progression & mastery | Documented | XP, crowns→levels, Legendary per unit, Duolingo Score `[OD]` |
| Content sequencing | Documented | Units by communication goal; lessons interspersed new + review `[OD]` |
| Short sessions | Documented | Bite-sized lessons; ~5 per level; daily-habit design `[OD]` |

**Notes:** Spaced-repetition algorithm/intervals not published; community criticism argues path removed old crown-based SR transparency `[TE forum]`. Adaptive difficulty documented at course and lesson level but no public algorithm detail. Explain My Answer (AI explanation of wrong answers) was a Max perk, made free for all Jan 1 2026 — a genuine corrective-feedback improvement now universal.

---

## 4. Motivation and Habit Systems — Critical Evaluation

**Encourages useful learning:**
- Daily streak + reminders → consistency habit (core to language acquisition).
- Mistake review + Explain My Answer → errors become learning moments (now free).
- Practice tab (free) → targeted review of mistakes/words/speaking/listening.
- Duolingo Score → progress tied to course completion/CEFR, not just XP.
- Friends Quests → cooperative accountability; Duolingo cites 5.6x course-completion correlation `[TE]`.

**Encourages engagement without improving understanding:**
- **XP leaderboards/leagues** reward volume (XP), not accuracy/depth; learners can grind easy lessons for XP and promotion. Demotion zone creates anxiety. Competition can discourage learners who fall behind `[TE Android Authority; forum threads]`.
- **Streak freezes/repairs purchasable with gems** → streak protection becomes a spend, decoupling streak from learning days.
- **Energy/Hearts pacing** → free users capped; pressure to subscribe to continue — conversion-tuned, not learning-tuned.
- **Monthly badge scarcity** → FOMO ("miss it, can't earn later") rather than outcome-based.

**Missing a day:** Streak breaks unless a Streak Freeze was bought in advance (gems; must be bought before the missed day). Streak repairable with gems; Super gets one free streak repair/month `[TE]`. Energy fully recharges in ~a day; Hearts regenerate.

**Competition discouraging learners?** Yes. Leagues demote bottom XP earners; <13 locked out of social features; private profile disables leaderboards. Duolingo's CEO acknowledged change aversion and that high-usage non-paying free users are "capped" by Energy `[TE SEC Q2 2025 earnings call]`.

**Rewards connected to meaningful outcomes?** Partially. XP rewards volume; Duolingo Score and Legendary tie to content mastery; mistake review ties to correctness. But the most visible rewards (leagues, gems, badges) are engagement proxies, not certified mastery. **Duolingo Score is not a certificate** `[TE whichlanguageapp]`; finishing B2 course ≠ B2 certification.

---

## 5. Current Feature Verification (Dec 2026)

| Feature | Status | Notes |
|---|---|---|
| Learning path | Current | Replaced tree Nov 2022 `[OD]` |
| Units / Guidebook | Current | Guidebooks not all languages |
| Stories / DuoRadio / Adventures | Current | Not all courses |
| Placement test | Current | Adaptive `[OD 2018 blog]` |
| Jump here? unit skip | Current | Irreversible |
| Hearts (mistakes) | Legacy on some accounts | Being replaced by Energy |
| Energy (usage pacing) | Current (rolling) | iOS Jul 2025; Android rolling; 25 units; ~1 day recharge; free users capped; Super unlimited `[OD blog Jul 2025; TE SEC Q2 2025]` |
| Practice tab | Current, free for all | Feb 18 2026 `[OD blog]`; iOS/Android; web unclear |
| Explain My Answer | Current, free for all | Jan 1 2026 (was Max perk) |
| Duolingo Score | Current | Oct 2024; 0–160; CEFR; ES/FR/EN courses |
| Legendary / Unit trophy | Current | Subscribers unlimited attempts |
| Friends Quests | Current | Mobile only; weekly |
| Daily Quests | Current | 3/day |
| Monthly Challenge badge | Current | Personalized target 20–100 quests |
| Leaderboards / Leagues | Current | Weekly; public profile required |
| Super Duolingo | Current | No ads, unlimited hearts/energy, personalized practice, unlimited Legendary, 1 streak repair/mo |
| Duolingo Max | Sunsetting | No new subs from Nov 2026; Video Call moving to Super `[TE]` |
| Video Call with Lily | Moving to Super | Most new Super subscribers have it `[TE Q2 2026 earnings]` |
| Roleplay | Max | Sunsetting with Max |
| Forums | Discontinued | Removed Mar 22 2022 `[OD announcement]` |
| Clubs | Discontinued | Removed ~Apr 2019 |
| Activity Stream | Discontinued | Removed Apr 2017 |
| Immersion | Discontinued | Removed Jan 2017 |
| Tinycards | Discontinued | Removed Sep 2020 |
| Timed Practice | Discontinued | Removed Sep 2020 |
| Chatbots | Discontinued | |
| Fluency Score | Discontinued | Removed (inaccurate) |
| Crowns (progress unit) | Replaced | Superseded by path/levels Nov 2022 |
| Lingots | Renamed | Gems on app; lingots on web |

**Platform differences:**
- Friends Quests: mobile only (not web).
- Energy: iOS first (Jul 2025), Android rolling; web still uses Hearts.
- Max: iOS/Android app only, not web; sunsetting.
- Characters tab: non-Roman script courses only.
- Practice tab: iOS/Android confirmed; web not stated.
- Leaderboards: app + desktop web.

**Age/region/subscription restrictions:**
- <13: no leaderboards/social features `[OD]`.
- Leaderboards: require public profile; classroom settings can disable `[OD]`.
- Max/Roleplay/Video Call: select courses; Max app-only `[OD]`.
- Prices: not published; A/B tested by account/platform/country `[OD; TE]`.

---

## 6. Platform Differences

| Aspect | iOS | Android | Web |
|---|---|---|---|
| Energy | Rolled out Jul 2025 | Rolling (behind iOS) | Hearts system |
| Friends Quests | Yes | Yes | No |
| Max / Roleplay / Video Call | Yes | Yes | No |
| Practice tab | Yes | Yes | Not stated |
| Leaderboards | Yes | Yes | Yes |
| Streak freeze/repair (Shop) | Yes | Yes | Yes |

Duolingo: "the experience may slightly differ from user to user" `[OD]`.

---

## 7. Visual Research and Evidence Limitations

I did **not** inspect rendered screens. `duolingo.com` homepage and `/approach` returned minimal JS shells; no screenshots or live UI were captured. Therefore no claims are made about typography, spacing, colour palette, animation, visual hierarchy, or mobile responsiveness. Structural observations come from text extraction of official help-center articles, not visual inspection.

Direct rendering (Duolingo app/desktop site) would be required for visual benchmarking — outside this read-only scope.

---

## 8. Six NORTH Variations (non-superficial; not Duolingo clones)

### Variation 1 — Adaptive Revision Path for Exam Subjects
**Concept/problem:** Students don't know what to revise next across English, Math, Biology, Chemistry; cramming dominates.
**User journey:** Diagnostic → placed on subject paths → daily "next lesson" mixes new concepts + spaced-repetition review of weak areas → unit mastery check → exam-mode sets.
**Learning mechanism:** Spaced repetition per topic, mastery thresholds, adaptive difficulty by correctness.
**Motivation mechanism:** Subject-completion progress (not XP leaderboards); streak for consistent short sessions; no public league.
**Visual direction:** Clean subject-coded paths (one colour per pilot subject), mastery checkmarks, calm hierarchy.
**Fit:** High — knowledge-dense, exam-mapped.
**Advantages:** Directly supports revision; mastery-based, not volume-based.
**Limitations:** Needs subject-matter content and syllabus validity.
**Complexity:** Medium.
**Risks:** Path may feel rigid; wrong spacing intervals reduce retention.

### Variation 2 — Mistake Notebook with Explain-Why
**Concept/problem:** Learners repeat the same errors without understanding why.
**User journey:** Wrong answer flagged → auto-collected to Mistake Notebook → short explanation (hybrid AI + human review) → linked re-practice item scheduled.
**Learning mechanism:** Immediate corrective feedback + delayed re-exposure (retrieval).
**Motivation mechanism:** "Mistakes cleared" count as progress; notebook shrinking = visible mastery.
**Visual direction:** List of errors with subject tags, confidence rating, "fixed" badges.
**Fit:** Math/Chemistry (procedural errors), English (grammar/usage), Biology (misconceptions).
**Advantages:** Grounds motivation in error correction, not XP.
**Limitations:** Explanations need subject accuracy (hybrid AI + human QA).
**Complexity:** Medium-high.
**Risks:** Incorrect AI explanations teach wrong facts — harmful for exams.

### Variation 3 — Practice Exam Centre (timed, full-length)
**Concept/problem:** No low-stakes simulation of JAMB/WAEC/NECO-style timed exams.
**User journey:** Select subject + paper length → timed attempt → score + per-question review → weak-topic recommendations → path updates.
**Learning mechanism:** Retrieval under time pressure; error analysis → targeted revision.
**Motivation mechanism:** Personal best scores, exam-readiness estimate, no peer ranking.
**Visual direction:** Exam-paper aesthetic, timer, section progress.
**Fit:** All four pilot subjects (exam-focused).
**Advantages:** Maps to real assessment; evidence-based progress.
**Limitations:** Needs past-question licensing or original item writing; security if used for real placement.
**Complexity:** Medium-high.
**Risks:** Could become "teach to the test"; timed pressure may discourage weaker learners.

### Variation 4 — Terry-as-Guide (3D tutor, non-competitive)
**Concept/problem:** Gamified characters can feel juvenile; no single supportive presence for revision.
**User journey:** Terry (male 3D tutor, per AGENTS.md) introduces units, gives pre-lesson framing, appears after mistakes with encouragement + hint (not answer), summarizes unit completion.
**Learning mechanism:** Scaffolding, worked-example framing, post-error hint.
**Motivation mechanism:** Relationship/continuity (same tutor across subjects), not points.
**Visual direction:** Consistent 3D character in calm UI; Terry separate from corporate mascot `[AGENTS.md]`.
**Fit:** All subjects; especially younger/less-confident learners.
**Advantages:** Human-like support without peer pressure.
**Limitations:** 3D modelling/rigging/animation pipeline is significant `[AGENTS.md planning]`.
**Complexity:** High.
**Risks:** Over-reliance on tutor; poor animation harms credibility.

### Variation 5 — Teacher-Assigned Revision Sets (class layer)
**Concept/problem:** Independent study lacks teacher guidance; no class-level visibility.
**User journey:** Teacher creates class → assigns revision set/practice exam → students complete → teacher sees class mastery + most-missed items (aggregated, no DMs).
**Learning mechanism:** Targeted assignment + class-level error pattern analysis.
**Motivation mechanism:** Class goals (cooperative), teacher recognition; no DMs `[AGENTS.md community rule]`.
**Visual direction:** Teacher dashboard + student view; boards for moderated community Q&A.
**Fit:** Schools/centres using NORTH for exam prep.
**Advantages:** Connects self-study to instruction.
**Limitations:** Requires teacher onboarding; moderation overhead for boards.
**Complexity:** Medium.
**Risks:** Privacy with minors; board moderation burden.

### Variation 6 — Subject-Specific Micro-Sessions (low-bandwidth mobile-first)
**Concept/problem:** Learners on weak connections/devices can't stream video; need short offline-capable sessions.
**User journey:** Download a subject pack → 5–10 minute micro-lessons offline → progress syncs when online → low-data text/image exercises.
**Learning mechanism:** Distributed practice, short sessions, offline-first.
**Motivation mechanism:** Session-completion streaks, download badges, data-usage transparency.
**Visual direction:** Minimal assets, text-first, works offline.
**Fit:** All four subjects; mobile-first markets.
**Advantages:** Accessibility; suits short attention windows.
**Limitations:** Limited rich media; content must be text/image-light.
**Complexity:** Medium (offline sync).
**Risks:** Too-short sessions may not build depth for complex subjects.

---

## 9. Recommendations: Adopt / Adapt / Reject / Investigate

### Adopt (for Study Studio / NORTH loop EXPLORE→THINK→TEST→REFLECT→ADAPT)
- **Guided path** (units → levels → lessons) with clear "what's next" — reduces decision fatigue.
- **Spaced repetition** built into the path, **cross-platform** (Duolingo limits some mechanics; NORTH should ship SR on web + mobile).
- **Mistake review + Explain My Answer-style feedback** — make error correction free and universal, not paywalled.
- **Short, bite-sized sessions** — fits mobile-first and low-bandwidth.
- **Duolingo Score-style granular progress** mapped to exam syllabus, not just XP.
- **Placement / skip-ahead** so learners don't re-learn known material.

### Adapt (modify before adopting)
- **Streaks:** Keep daily-consistency streak, but **do not sell** streak freezes/repairs; offer a free "pause" for illness/exams.
- **XP/Leaderboards:** Do **not** use public competitive leagues as the primary progress signal. If used, opt-in, private-by-default, never the basis for mastery claims. NORTH needs "academic mastery rather than XP accumulation."
- **Energy/Hearts pacing:** Do **not** cap free learners' exercises per day (blocks revision before exams). Any pacing mechanic must be generous and never prevent pre-exam revision.
- **Monthly badge scarcity:** Avoid FOMO badges that disappear; use enduring mastery credentials instead.

### Reject
- **Public competitive leagues with demotion** as core motivator — discourages learners, optimizes for XP volume not understanding (contradicts academic-mastery goal).
- **Paywalling core learning features** (unlimited hearts, mistake review, Legendary attempts) — lesson content free; paid elements = convenience/extras, not access to learning.
- **Max-style AI video/roleplay as flagship** — Duolingo is sunsetting Max; conversational AI should supplement, not lead. Terry must remain a planned 3D teacher per AGENTS.md, not a mascot.
- **Discontinued social patterns** (open forums, clubs, activity stream) — Duolingo removed them for moderation/safety; NORTH's moderated boards/no-DMs rule is safer.

### Investigate further
1. Whether Duolingo's spaced-repetition intervals actually improve retention (no public algorithm; community criticism exists).
2. Duolingo efficacy research for non-language subjects (evidence is language-centric).
3. Energy vs Hearts impact on actual completion (Duolingo's metrics favor engagement/conversion; independent learning-outcome data limited).
4. Offline-first technical feasibility with Drizzle + chosen sync approach.
5. Age-appropriate design for younger learners (<13 restrictions mirror COPPA-type concerns; NORTH pilot audience is secondary-school age).

---

## 10. Risks and Potential Failure Points

- **Copying gamification without outcomes:** XP/streaks/leagues can raise DAU while not improving exam performance — exactly what Duolingo optimizes (DAU, time spent, conversion).
- **Mistake-punishment pacing (Hearts/Energy):** For exam prep, being unable to revise due to a daily cap is directly harmful.
- **AI explanation errors:** In Math/Chemistry/Biology, a wrong "explain my answer" teaches misconceptions; hybrid AI + human review essential.
- **Over-reliance on streaks:** Streak-break demotivation can cause abandonment; streak freezes monetize anxiety.
- **Terry/3D complexity:** Building a realistic male 3D tutor with rigging/animation is high effort; under-resourced it becomes a credibility liability (per AGENTS.md, static AI portraits ≠ completed 3D characters).
- **Community safety:** Even moderated boards need active moderation; no DMs at launch is correct but boards still need rules and reporting.

---

## 11. Sources and Confidence Levels

**Official Duolingo `[OD]` (high confidence for documented claims):**
- Help Center: Learning path guide; What is a streak; What are leaderboards/leagues; What is Super Duolingo; What is Duolingo Max; How can I skip the basics; Using Duolingo section.
- Blog: New home-screen redesign science (May 2022); Duolingo 101 (Dec 2024); Duolingo Score (Oct 2024); Practice tab free (Feb 2026); Energy switch (Jul 2025); Friends Quests (Sep 2022); Explain My Answer free.
- Help/announcement: Forums removed Mar 2022.

**Third-party `[TE]` (medium confidence; labelled as such):**
- Pricing: aiplanly.com, duolingoguides.com, onlinecourseing.com, mindomax.com (Dec/Nov 2026) — Duolingo does not publish prices; figures are account/App-Store observations.
- Max sunsetting: Duolingo Q3 2026 shareholder letter (TE via duolingoguides/familypro/flugdrachenkurse), SEC Q2 FY25 shareholder letter (Energy results).
- Energy: The Verge (May 2025), Android Authority (Oct 2025), SEC Q2 2025 earnings call (von Ahn), whichlanguageapp.com, Class Central.
- whichlanguageapp Duolingo guide (Oct 2026 read) for Score, Energy/Hearts, course-end B2.
- duoguides.com (Nov 2026) for quest mechanics; duoplanet for Friends Quests.
- forum.duome.eu / duolingo.hobune.stream for discontinued features (forums, clubs, activity stream, immersion, tinycards, timed practice, chatbots, fluency score, crowns).

**Confidence:** High for OD-documented mechanics and current feature status; medium for TE pricing and A/B-tested feature availability; low for any claim about learning-efficacy outcomes (not independently measured here).

---

## 12. Independent Conclusions

Duolingo excels at **habit formation and daily engagement** via streaks, bite-sized lessons, spaced-repetition-path structure, and mistake review — all relevant to NORTH's Study Studio. Its pacing (Hearts→Energy), public XP leagues, and purchasable streak protection are **engagement/conversion mechanics first**, and can conflict with academic-mastery goals and equitable access before exams.

NORTH's existing decisions (pilot subjects English/Math/Biology/Chemistry; hybrid AI; Terry male tutor; moderated boards no DMs; Drizzle; credentials auth) are sound and should be kept. The Duolingo lessons worth borrowing are **structural and feedback-related**, not the competitive-gamification layer.

NORTH should build a mastery-backed revision loop (EXPLORE→THINK→TEST→REFLECT→ADAPT) using a guided path, spaced repetition, free mistake review, and subject-mapped progress — while rejecting public leaderboards, XP-as-mastery, and daily exercise caps. Terry should remain a planned, properly-built 3D tutor, not a mascot or chatbot shortcut.

This report is research only. Nothing has been implemented, committed, or pushed. Awaiting founder review.

---

## Questions NORTH Should Answer Before Adopting Any Duolingo-Inspired Mechanic

1. **Mastery vs. engagement:** Will progress be measured by exam-relevant mastery (correct syllabus coverage, error reduction) or by XP/streak volume? If the latter, what evidence shows it improves scores?
2. **Pacing before exams:** If any daily exercise cap exists (Hearts/Energy-style), can a student still revise unlimited amounts in the week before JAMB/WAEC/NECO?
3. **Streak psychology:** Will streaks be free and pause-able (illness/exams), or will streak freezes/repairs be sold — monetizing anxiety?
4. **Competition opt-in:** If leaderboards exist, are they private-by-default and opt-in, with demotion removed, so they never discourage weaker learners?
5. **AI explanation safety:** For Math/Chemistry/Biology, who verifies AI-generated "explain why wrong" answers before they reach students, and what is the fallback when the AI is wrong?
6. **Terry scope:** Is the 3D male tutor budgeted for modelling, rigging, animation, and integration — or will Terry remain a planned future feature? (Per AGENTS.md, static portraits are not acceptable as interactive characters.)
7. **Offline/low-bandwidth:** Given pilot-subject markets, must core revision work offline on weak connections?
8. **Community moderation:** With moderated boards and no DMs, who moderates, what is the escalation path, and how are minors protected?
9. **Age restrictions:** Will under-13 learners be restricted from social features (mirroring Duolingo), and is the pilot audience secondary-school age?
10. **Paid/free boundary:** Which features are free (all lesson content, mistake review, spaced repetition) versus paid (convenience/extras), and does any paywall gate exam-critical revision?
