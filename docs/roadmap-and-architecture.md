# Mahābhārata — The Painted Epic: Roadmap, Sprints & Working Agreement

Live site (Sprints 1–4 + design v2): https://mahabharata-git.rbhonsle1998.workers.dev
Sprint 5 preview (PR #17, merge pending): https://sprint5-narration-mahabharata-git.rbhonsle1998.workers.dev
Sprint 6 preview (PR #18, stacked on #17, merge pending): https://sprint6-kala-mahabharata-git.rbhonsle1998.workers.dev
Repo: https://github.com/clicketybang/mahabharata · Host: Cloudflare Workers (static assets), Worker `mahabharata-git`, a Preview per branch
Rules: `docs/base-rules.md` · Scene, picture and figure design: `docs/scene-page-design.md`
Sprint docs (in the claude.ai project "Mahabharat", not in this repo): `sprint-7-brief.md` (awaiting approval), `sprint-6-review.md`, `test-round-1-findings.md`, `sprint-6-brief.md` (earlier: sprint-1 to 5 briefs and reviews, `sprint-4-spine-outline.md`)

---

## 0. Working agreement: approval gates
1. **Sprint brief before every sprint.** Before any work starts, Claude posts a Sprint Brief: goal, the task list with details, the decisions needed (each with a recommendation), deliverables, acceptance criteria, and what is explicitly out of scope. **No sprint work begins until the owner approves it** (or amends it).
2. **Decision gates inside a sprint.** When a task reaches a decision that wasn't settled in the brief (a scholarly interpretation, a rule change, art direction, a cost, anything public-facing), Claude stops, lays out the options with a recommendation, and waits for approval. Other tasks keep moving.
3. **Sprint review at the end.** A demo link, what changed, test results, and what carries over. The next brief comes with it.
4. **Base rules change only by explicit approval.** They are recorded in `base-rules.md` with a date.
5. **Decisions log.** Every approval is recorded in §1.
6. **How changes land (D2, 2026-11-21).** Each task is a pull request with a Cloudflare Preview link. Claude merges once CI passes; rule changes and anything public-facing (including merges that change the live site) wait for the owner's OK. Branch history is not rewritten.
7. **Merging to `main` needs the word "merge" (2026-11-22)**, or an explicit instruction to merge once done. A general instruction such as "push all to git" is not taken as the OK to change the live site.

## 1. Decisions log
| Date | Decision |
|---|---|
| 2026-11-16 | Format: a scroll-driven web app with game layers (not a game engine) |
| 2026-11-16 | Audience: 21+; difficult material told plainly with content notes |
| 2026-11-16 | Chronology / branching rule is non-negotiable (base-rules Rule 1) |
| 2026-11-16 | **Final design: Srikalahasti Kalamkari** (theme switcher hidden) |
| 2026-11-16 | Expert review (historian, HCI and storytelling) accepted; its recommendations are folded into the sprints below. Each one is approved in detail when its sprint comes up |
| 2026-11-16 | **Framework: Astro** (static output, React islands, MDX). **Repo: github.com/clicketybang/mahabharata** (public) |
| 2026-11-16 | **Hosting: Cloudflare Workers with static assets**, deployed by Workers Builds from GitHub (Worker `mahabharata-git`) |
| 2026-11-21 | **Sprint 1 approved.** D1 faithful port first · D2 PR per task with preview; Claude merges on green CI except rule or public-facing changes · **D3 moments as MDX from the start** · D4 `ce_ref` at parva·adhyāya, unverified until review · D5 hidden themes moved to `explorations/` · D6 reader progress on the device only · **D7 delete the v6 prototype after Sprint 1**; later sprints build only on the new site |
| 2026-11-21 | **Sprint 2 approved (all recommendations).** D1 honour the device's reduce-motion setting, no toggle · D2 "Read as text" and per-beat warnings stay removed (struck from the roadmap) · D3 measure mobile performance first, images only if needed · D4 WCAG 2.2 AA for text, controls and navigation |
| 2026-11-21 | **Artisan and scholar outreach (Tracks B and C) are run by the owner separately.** Claude does not shortlist reviewers or send letters; the Sprint 1 drafts stay in the project as reference only |
| 2026-11-21 | Sprint 2 result: no raster conversion needed (60 fps on a throttled phone); every painting carries a screen-reader description, required by the validator |
| 2026-11-22 | **Sprint 3 approved (all recommendations).** D1 places in three levels; Deśa shows realms and sites, spots in the site's info strip; Kāla one row per site · D2 vessel → Pramāṇakoṭi on the Gaṅgā, Duryodhana captured → Dvaitavana, Yakṣa → the lake in Dvaitavana (for scholarly review) · D3 a certainty flag with a one-line reason per place, unverified · **D4 line pattern = family line, colour = the individual** (A7) · D5 UI icons in the kalam-line style |
| 2026-11-22 | **Sprint 4 approved (all recommendations, see `sprint-4-brief.md`).** The spine outline is an owner gate: no vignette text is written until `sprint-4-spine-outline.md` is approved or amended |
| 2026-11-22 | "Push all to git" taken as: push every branch and open PRs, not merge (working agreement item 7) |
| 2026-11-22 | **Owner: "merge".** PRs #1–#8 merged to `main` in order (merge commits, no history rewritten); the live site now runs Sprints 1–3 and the Sprint 4 tooling. One flaky keyboard-check timeout on `main` passed on re-run. **v6 prototype artifact deleted (D7).** |
| 2026-11-22 | **Spine outline approved as is** (108 moments, 82 new, incl. *birds-eye*, *heir*, *half-truth*) |
| 2026-11-22 | **Outline Q2 (a):** the hidden year's assembly flag moves from *disguise* to *recognition*. **Q3 (b):** Kuntī's war absence states only what the text shows: "Last seen at Vidura's house in Hastināpura (5.88); the text next shows her among the women at the field after the war (Strī Parva)". Draupadī at Upaplavya is stated plainly (10.11) |
| 2026-11-22 | **Sprint 4 work complete** (PRs #9–#14, all green; review in `sprint-4-review.md`). **Sprint 5 brief posted for approval** |
| 2026-11-22 | **Owner: "merge".** PRs #9–#14 merged to `main` in order; the live site now has the whole drafted spine (108 moments) |
| 2026-11-22 | **Design v2 (owner).** A trial (#15, closed) compared typefaces, borders and pictures. The owner chose: **type "Old press"** (IM Fell English SC + Alegreya); **creeper borders at thresholds only, with a prettier plain frame on story pages**; **detailed pictures**; **names on hover/focus** for portraits and in the maps. **No Kalamkari artist will be commissioned: all art is designed and drawn by Claude**, including a full figure library (baby / child / teen / adult / old, men and women; jewellery, crowns, hair, clothes, patterns). Owner asked for it to be built now and merged once done: **PR #16 merged**, CI and deploy green |
| 2026-12-05 | **Sprint 5 approved (all recommendations, D1–D7).** D1 narration time from `ce_ref`, overridable · D2 narration lane + story/telling order toggle + "Told by" chip on every page · D3 told tales off the timeline, reached by ◎ links · D4 Nala and Sāvitrī first · D5 3–4 pages per tale · D6 the Gītā shown on two clocks · D7 home: "Begin at the beginning" first, then "Begin with the teller" and "Enter the Dice Hall" |
| 2026-12-05 | **Sprint 5 work complete** (PR #17, green; review in `sprint-5-review.md`). **Sprint 6 brief posted for approval** |
| 2026-12-06 | **Owner: story order only.** Telling order as a way to read would confuse next to story order (and "Begin with the teller" led nowhere: Naimiṣa is the last moment in story time). **Removed:** the "Begin with the teller" start, Kāla's story/telling order toggle and narration lane, and the on-page "Two clocks" note (this amends Sprint 5 D2, D6 and D7). **Kept:** the "Told by …" label on every page; ◎ told tales; out-of-order telling noted in the Sources drawer ("When it is told"); telling-time data under the hood. PR #17 updated and green; merge awaits the owner's "merge". Sprint 6 brief updated to match |
| 2026-12-06 | **Sprint 6 approved with changes.** **D1 (b)** a Claude-only expert review (no sessions with real readers this sprint) · D2 test mode (on-device log, export) · **D3: owner would like "essentially all", or (a) if that is too heavy. Built: at most 8 named lines by default plus an "All lines" toggle** · D4 ribbons by family line · D5 eras → books → moments · D6 empty rows shrink to a hairline · D7 phones open at the era level |
| 2026-12-06 | **Sprint 6 work complete** (PR #18, stacked on #17; review in `sprint-6-review.md`, findings in `test-round-1-findings.md`). Expert-review fixes include **Karṇa followable from his debut**, which adds a 4th choice at the tournament, the armies gathering and Droṇa's fall, and Nakula at Bṛhadaśva's. **Sprint 7 brief posted for approval.** Merges of #17 and #18 await the owner's "merge" |
| 2026-12-25 | **Owner approved adding `CLAUDE.md`, the base rules, this roadmap and the scene design to the repo** as a pull request, not merged, so that building work can move to Claude Code |
| open | Languages at launch; accounts vs local-only; custom domain |

## 2. What the expert review changed (summary)
- **Structure:** add *assembly moments* (bottlenecks built into the cast data) *(done, Sprint 4)*, a third link type "◎ tale told" for upākhyānas *(done, Sprint 5)*, two clocks (story time and narration time) *(owner 2026-12-06: story order only; telling time is kept as data and noted in the Sources drawer)*, and a "who is speaking" layer *(a "Told by" label on every page, Sprint 5)*.
- **History:** cite the "Critical Edition baseline", not "Vyāsa's original". Use four variant tiers (CE text / CE apparatus / other recensions / later and regional tellings) with one-line debate notes *(Sprint 7)*. Make places hierarchical with certainty flags *(done, Sprint 3)*. Use story time only, never BCE dates. Add a cosmic register as a toggle.
- **HCI:** reduced-motion support, native scroll only, screen-reader alternatives, solid caption cartouches, a breadcrumb return stack, English glosses on tabs, an inline (not modal) "why this path" note, Kāla focus+context *(done, Sprint 6)*, and progress framed as threads walked rather than a completion %. *(Settled 2026-11-21: no motion toggle; the device's setting is honoured; screen-reader descriptions instead of a text mode. Done, Sprint 2.)*
- **Story:** draft the whole spine before painting more scenes *(done, Sprint 4)*. Alternate quiet and intense scenes *(enforced in CI, Sprint 4)*. Put dilemmas before the reveal, and Gītā links after the conflict.
- **Design:** use Kalamkari as a *grammar* (registers, in-cloth captions, creepers marking thresholds). Use identity colour plus line pattern, never "demon red" *(done, Sprint 3)*. Contrast-test all text. ~~Commission, credit and pay Srikalahasti artisans~~ *(owner 2026-11-22: no artisan commission; Claude draws all art)*. Label code-drawn art "in the manner of" Srikalahasti Kalamkari.
- **Process:** a data model with `ce_ref` on every moment, a scholarly reviewer panel, think-aloud user tests *(Sprint 6: owner chose a Claude-only expert review; test mode is ready for real sessions)*, and metrics (spine reach, disorientation signals, comprehension, reflection uptake).

## 3. Architecture (as built, Sprints 1–6 + design v2)
- **Astro 7** static site; one React island (`src/components/Reader.tsx`) mounts a **typed, modular engine** (`src/engine/`: state, data, pages, camera, nav, overlays, focus, badges, **testlog**, maps/{kala, desha, panels}, rule).
- **Art** (`src/art/`):
  - `figure.ts`, the **figure library** (5 ages × men/women; hair, crowns, jewellery, garments, patterns, 22 poses incl. Yama's noose);
  - `looks.ts`, which gives people's looks at the current story time to hand-drawn art;
  - `scenery.ts`, detailed scenery by place type between register bands;
  - `vignettes.ts`, composed and hand-drawn pictures;
  - `worlds.ts`, the painted scroll scenes;
  - `tiles.ts`, creeper bands and frame corners;
  - `icons.ts`.
- **Type:** IM Fell English SC (headings, labels) and Alegreya (body), self-hosted with `@fontsource`.
- **Content collections** (`src/content.config.ts`):
  - `moments` as MDX: frontmatter = facts, incl. `t_narration` and `narration_note` overrides; the body may hold `<Beat>`, `<Jump>` and **`<Tale>`** (◎);
  - **`tales`** as MDX (Sprint 5): told-tale parts with `tale`, `part`/`of`, `told_in`, `teller`, `listener`, `setting`, cast, `ce_ref`. They are off the timeline;
  - `people` (`figure`, `stages`, `principal`, `minor`), `places`, `families`, `edges`, `tellings`.

  **110 moments, 7 told-tale pages, 70 people, 56 places, 17 family lines.**
- **Telling time (data only):** `tn` = parva × 1000 + first adhyāya, unless overridden. The data also includes `story.telling` and each moment's `frames`. The reader uses only story order; where `narration_note` is set, the Sources drawer shows it as "When it is told".
- **The rule** lives in one file, `src/engine/rule.js`, used by both the reader and the validator. Tales are outside it.
- **Validator** `scripts/validate.mjs`: 19 error codes, incl. place hierarchy, `missing-alt`, `assembly-incomplete` and **`tale-told`**; fixtures; 38 tests. It runs in CI and before every build.
- **Traversal check** `scripts/traverse.mjs` (strict in CI): no dead ends, no unreachable moments, no broken principal threads, and no more than 3 intense moments in a row. **Follow steps** (Sprint 6, report only): 398/422 steps of principal threads are offered as a choice (`--gaps` lists the rest).
- **Identity colours** `scripts/identity-colours.mjs` (126 pairs) and `scripts/pick-identity-colours.mjs`.
- **Names on hover and focus:** one global tooltip (`#tip`) for any element with `data-tip`.
- **Kāla (Sprint 6):**
  - Zoom: eras / books / moments (buttons, − and = keys, Ctrl/⌘ + wheel, pinch; remembered on the device; phones start at eras).
  - Lines: at most 8 named lines, plus family ribbons (with "Others") that unfold on tap; an "All lines" toggle; a "Follow…" menu.
  - Rows with nothing in view shrink to a hairline, worked out again when scrolling stops.
  - Also: an eras ribbon, ◎ tale cartouches and the lamp at every level; portraits as cached images; the text version rebuilt only on change.
  - Slowest interaction on a phone at 4× throttle: 112–136 ms (`docs/sprint6/perf.json`).
- **Test mode** (`src/engine/testlog.ts`): only with `?test=1`. It keeps an on-device log of pages (and how each was reached), choices, maps, tales, Returns and time per page, plus a summary of "lost" signals, exported as one JSON file. Without it, nothing is recorded.
- **CI** (GitHub Actions): validate → traversal (strict) → fixtures → contrast → identity colours → type check → build → parity → axe → keyboard + reduce-motion. **Deploy:** Cloudflare Workers Builds, production on `main` and a Preview per branch.
- **Story graph schema v2**
```
Moment { id, t_story, t_narration?, narrator_chain[], narration_note?, place_id (site|spot), cast[{id, role, pose?, seated?}],
         title, status, era, parva, dev?, ce_ref{parva, adhyaya, label, verified}, variant_tier, debate_note?, content_notes[],
         assembly?, absent[{id, reason}], quiet?, dilemma?, gita_links[], sources[], branches[[character|place, id]],
         (built) intro, len, day?, cams[], anchors{}, beats with alt · (drafted) art?, art_alt }
Tale   { id, tale, tale_title, part, of, title, dev, told_in, teller, listener, setting, cast[{id, pose?, seated?}],
         ce_ref, debate_note?, content_notes[], art?, art_alt }
Place  { id, parent_id, level: realm|site|spot, name, short?, certainty, certainty_note, map_xy, r?, desc, icon, band? }
Family { id, name, pattern, note }
Edge   { id, from, to, type: next_by_character|next_by_place|memory|omen|tale_told|curse_fulfilment|boon_fulfilment, note? }
Person { id, name, dev, bio, identity_colour, family, principal?, minor?, home, returns_home, death_t?, amsha?, aliases[],
         figure{}, stages[{from, age, …figure overrides}] }
Telling{ id, name, region, tier }
```

## 4. Sprint plan (2-week sprints; each gated by an approved brief)
**Track A (product)** runs sprint by sprint. **Track C (scholars)** runs in parallel and **is run by the owner**. Track B (artisans) was closed on 2026-11-22: there is no artisan commission, and Claude draws all art.

| # | Sprint | Key tasks | Review items folded in |
|---|---|---|---|
| 0 | Prototypes ✔ | Scene engine, maps, chronology rule, Kalamkari | — |
| 1 | Foundations & story graph v2 — **✔ merged** | Repo and framework, port v6 into components, schema v2 (MDX), CI validator, deploy pipeline with previews, `ce_ref` on the 26 moments | Data model fields; typed edges |
| 2 | Accessibility, navigation & a clean engine — **✔ merged** | Typed modular engine; screen-reader descriptions and map text versions; keyboard path and focus; device reduce-motion; performance measured; contrast 22/22 | HCI must-fixes |
| 3 | Places, colour & Kalamkari grammar — **✔ merged** | Places realm › site › spot with certainty + reasons; Deśa regions + certainty legend; Kāla rows per site; colour = person, pattern = family line, colour-blind check; kalam-line icons | Geography; colour ethics; authenticity |
| 4 | The whole spine, drafted — **✔ merged** | 108 moments, 60 people, 51 places; 13 assembly moments + `assembly-incomplete`; traversal check (strict); composed + hand-drawn vignettes; Kāla at scale | Spine-first production; pacing |
| — | Design v2 — **✔ merged (#16)** | Old press type; ornate plain frame; detailed scenery; figure library and life stages; poses; names on hover | Owner's art direction |
| 5 | Told tales & who is speaking — **✔ done (#17 green, merge pending owner OK)** | ◎ tale told + told-tale register; Nala and Sāvitrī; "Told by" on every page; out-of-order telling noted in Sources; home start. *(Telling-order view dropped by the owner on 2026-12-06.)* | Frames; upākhyānas |
| 6 | Kāla at scale & test round 1 (expert review) — **✔ done (#18, stacked on #17, merge pending owner OK)** | Kāla ≤ 8 named lines + All lines + Follow menu, family ribbons, zoom eras → books → moments, collapsed rows, phone default; test mode (`?test=1`); Claude-only expert review with 10 fixes (incl. Karṇa's thread) | Testing; storyline scale |
| 7 | Variants & sources — **brief awaiting approval** | `variants` collection with four tiers and debate notes; "Sources & tellings" drawer; the tellings selector (Villi Bhāratam & the Draupadī cult, Pandavani, Barbarīka / Khatu Shyam, Wayang) as a comparison drawer with ◇ marks on Kāla; Rāmopākhyāna; Sprint 6 carry-overs | Source honesty |
| 8 | Dilemmas & the Gītā | Dilemma-before-reveal pattern at key moments; reflection journal in Mārga; full Gītā (700 verses) linked after the conflict; the many Gītās (Vidura Nīti, Sanatsujātīya, Anugītā, Vyādha Gītā, Yakṣa Praśna) | Teaching without preaching |
| 9–11 | **Animating the spine (Claude-drawn)** | Scroll-animated scenes from the figure library, in order of spine importance (about 3–4 per sprint), each with camera choreography; extend the library as scenes need | Art in the manner of Kalamkari, labelled as such |
| 12 | Karma Web, cosmic register & war room | Curses and boons as storylets; aṃśāvataraṇa toggle; Kurukṣetra day-by-day (armies, vyūhas, commanders) | Storylets; cosmic register |
| 13 | Register panels, Telugu & audio | End-of-scene register summary panels (shareable); Telugu captions alongside Devanagari; shloka audio and ambience | Could-dos |
| 14 | Test round 2, scholarly pass, launch | Second test round (with real readers); full scholarly review; performance and PWA; colophon; launch | Process |

**Track B — artisans: closed 2026-11-22** (owner: no Kalamkari artist will make the art). `track-b-artisan-outreach.md` is kept only as history, in the claude.ai project.
**Track C — scholars (owner-run):** `track-c-scholar-outreach.md` is kept as reference, in the claude.ai project. There are now **110 moment `ce_ref`s, 7 tale `ce_ref`s, 4 "when it is told" notes** and **56 place certainties** to verify. Priorities are in `sprint-4-review.md` and `sprint-5-review.md`.

## 5. Content scope reference (kept from earlier planning)
- **Pre-epic:** cosmic frame and yugas; aṃśāvataraṇa; the Lunar dynasty (Soma → … → Yayāti → Duṣyanta & Śakuntalā → Bharata → Kuru → … → Śāntanu); Paraśurāma; Kṛṣṇa's early life (Harivaṃśa, labelled); rebirth links.
- **Post-epic:** Parīkṣit and the coming of Kali; Janamejaya's snake sacrifice and the frame; Kali Yuga dating presented as a debate; living legends (Aśvatthāmā, Pandav Līlā, Khatu Shyam, Draupadī Amman).
- **Coverage gaps from the Sprint 0 audit:** about 400 people (including all 100 Kauravas by name); further upākhyānas (Nala and Sāvitrī done in Sprint 5; Rāmopākhyāna planned for Sprint 7); and the full list of missing episodes per parva.
- **Tellings:** CE baseline; Southern recension; Telugu Āndhra Mahābhāratamu; Tamil Villi Bhāratam and the Draupadī cult; Kannada Pampa and Jaimini; Odia Sāraḷā; Bengali Kāśīrām; Malayalam; Rajasthani; Pandavani; Garhwali; Bhil; Jain; Buddhist Jātakas; Wayang; Balinese; modern works (summarised and cited, never reproduced).
- **Feature backlog:** Atlas extensions, Codex (astras, bows, kingdoms), chronology panel (debates only), character depth pages, audio.
