# Base Rules — non-negotiable for everything we build

These rules apply to every scene, data file, prototype and future build. A change to any of them must be an explicit, dated decision recorded here.

## Rule 1 — The River of Time (chronology)
1. **Scenes follow strict chronological order.** Every moment in the story graph has a story-time index, exactly one `place`, and a `cast`.
2. **The choices at the end of a scene branch only by CHARACTER or by PLACE.**
   - *Follow <character>*: allowed only for a character present in the current scene. It leads to the **next moment in time** in which that character appears.
   - *Go to <place>*: leads to the **next moment in time** whose setting is that place.
3. **Choices never jump through time.** A choice can never go backward. It can never skip ahead past the next moment of the character or place it follows.
4. **Choices are generated from the story graph, never hand-linked.** Authors declare only `branches: [["character", id] | ["place", id]]`. The engine works out each destination and rejects any branch that breaks these rules.
5. If the next moment exists but hasn't been painted yet, its card is shown but disabled ("not yet painted"), never replaced by a different scene.

## Rule 2 — Time jumps live only in the text (and in the indexes)
- Within the story, past and future are reached only through **inline links in the narrative text**: memories (↺), and omens or foreshadowing (⟳). The engine tags these automatically.
- The **indexes** (the maps, and a character's own story page) let the reader look up and open any moment. They are reference tools, not story choices.
- Every jump pushes a return point. "↩ Return to …" restores the exact scroll position.
- Jumps do **not** count as the reader's path (Mārga). Only end-of-scene choices do.

## Rule 3 — Source honesty
- The baseline is the **BORI Critical Edition**, cited as the "Critical Edition baseline", never as "Vyāsa's original". Later additions and folk tellings are labelled as variants.
- Pre- and post-epic material (Harivaṃśa, Purāṇas) is labelled as outside the epic.

## Rule 4 — Audience is 21+
- Difficult material is told plainly, with content notes on the scene header and on individual captions.

## Rule 5 — Maps are visual first
- Lines, icons, medallions and glow; names on tap or once explored. Tab labels are fixed: **Kāla** (time), **Deśa** (land), **Pātra** (souls), **Mārga** (path), **Smṛti** (bookmarks).
- Every place label and every character portrait is tappable everywhere it appears.

## Rule 6 — Every character portrait opens that character's story
- Tapping a portrait anywhere opens that person's moments in chronological order, with **"you are here"** marked on the moment matching where the reader was (or their next moment after it).

## Amendments from the expert review — accepted in principle 2026-11-16
Each one gets detailed approval in the sprint brief that implements it. None of them weakens Rule 1.
- **A1 · Assembly moments (Sprint 4).** Key moments (the dice, the departure into exile, the end of the incognito year, Kṛṣṇa's embassy, the Gītā, Bhīṣma's fall, Abhimanyu, Karṇa, the broken thigh, and Ādi-era equivalents) carry every active thread in their cast. Rule 1 alone then guarantees that every path passes through the spine.
- **A2 · "◎ tale told" (Sprint 5).** A third kind of inline link for upākhyānas. A telling happens at a story time and place, to a listener. Its contents are shown in a told-tale register, pushed onto the return stack, and never counted as the reader's path.
- **A3 · Two clocks (Sprints 1 and 5).** Every moment has a story time and, where relevant, a narration time and narrator chain (Ugraśravas › Vaiśampāyana › Sañjaya). For example, the Gītā happens on Day 1 in story time and is told on the night of Day 10.
- **A4 · Four variant tiers (Sprint 7).** CE constituted text / CE apparatus / other recensions / later and regional tellings, with one-line debate notes where scholars disagree.
- **A5 · Hierarchical places with certainty (Sprint 3).** Realm › site › spot, each marked textual / traditional / conjectural. Still one place per moment.
- **A6 · Tab glosses (Sprint 2).** The Sanskrit tab labels stay, with permanent English glosses beneath them.
- **A7 · No moral colour coding (Sprint 3).** Character identity is shown with colour plus line pattern. Hue never encodes good or evil.
- **A8 · Artisan ethics (Track B).** Commissioned Srikalahasti artists are credited and paid. Code-drawn art is labelled "in the manner of Srikalahasti Kalamkari".

## Design decisions log
- 2026-11-16 — **FINAL DESIGN: Kalamkari (Srikalahasti).** The theme switcher is hidden; Madhubani and Pichwai stay in the code only as explorations.
