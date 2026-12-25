# Scene Page Design — scroll scenes & maps

Live site: https://mahabharata-git.rbhonsle1998.workers.dev (the v6 prototype was deleted 2026-11-22)
**Read `docs/base-rules.md` first. The chronology rule overrides anything here.**

## Owner decisions (2026-11-16, v6)
- **Removed:** the end-of-scene register panels, Telugu titles (Devanagari only), the per-page credit line (credits will go in one closing colophon at the end), the motion toggle (camera motion is always on), "Read as text", and per-scene and per-caption content warnings.
- **Content notice is shown once**: a 21+ entry gate before the reader first enters the story ("Before you enter…"), remembered after that.
- The goal is **play**: a gamified, immersive journey, not a reading or study tool.

## Owner decisions (2026-11-22, design v2)
- **Type: "Old press".** IM Fell English SC for headings and short labels, Alegreya for body text (18px), Tiro Devanagari Sanskrit for Sanskrit. Fonts are self-hosted (no Google Fonts request). The label font is a token (`--fl`), so it can change in one place.
- **Borders:** creeper borders stay **at thresholds only**. Story pages get a **prettier plain frame**: a double ink rule, a thin madder rule and an ochre rule inside it, and a rosette-and-creeper ornament in each corner.
- **Pictures: detailed**, and **all art is drawn by Claude in code**. No Kalamkari artisan will be commissioned. Every page has full scenery and fully designed people (see "Figure library" below). Art stays labelled "in the manner of" Srikalahasti Kalamkari.
- **Names on hover and keyboard focus** for every portrait circle, and in the maps (Kāla lines, dots, moments and medallions; Deśa places; Pātra cards; Mārga steps), and on figures in the pictures.

## Owner decisions (2026-12-06)
- **Story order only.** There is one reading path: the order things happened. There is no telling-order view and no narration lane on Kāla.
- **Who is speaking:** a short "🗣 Told by … to …" label on every page. Where the text tells something out of order (the Gītā after Bhīṣma's fall; deaths announced before the days that led to them), the Sources drawer says so in one line, "When it is told".
- **Home:** "Begin at the beginning" (Śakuntalā), "Enter the Dice Hall", "Open the Maps".

## Visual system (final: Srikalahasti Kalamkari)
- **Palette:**

  | Name | Hex |
  |---|---|
  | Cotton | #f6ecd8 |
  | Cotton-deep | #eedfc0 |
  | Caption cream | #fbf4e4 |
  | Iron ink | #2b2018 |
  | Madder | #a63a2b |
  | Madder-brown (headings) | #8a2f22 |
  | Indigo | #2e4377 |
  | Ochre (fills only) | #c9973a |
  | Leaf (fills only) | #5b7a46 |
  | Muted text | #6e5b45 |

  The background is a faint cotton weave with warm washes; there is no grey texture.
- **No moral colour coding:** every skin is a natural human tone, and Kṛṣṇa is indigo by convention. Kāla lines use an identity colour plus a line pattern.
- **Kalamkari grammar:**
  - Story pages sit in the ornamented double-rule frame.
  - Creeper borders appear only at thresholds: the title page, and anything reached through a memory, an omen, a ◎ told tale or the index, with a ribbon saying which.
  - Captions are a register band inside the cloth frame.
  - Every picture sits between two register bands of lotus buds.

## Told tales (Sprint 5)
- **Link:** a ◎ link in a moment's text ("the tale of Nala ◎ tale told") opens the tale in the **told-tale register**.
- **The register:**
  - a threshold border;
  - a ribbon naming the teller and listener ("◎ A tale told by Bṛhadaśva to Yudhiṣṭhira");
  - "◎ The Tale of Nala · part 1 of 4 · set in …";
  - a picture, the text, and buttons for the previous and next part;
  - "↩ Return to …", which lands at the exact scroll position the reader left.
- **Off the timeline:** tales are never offered as end-of-scene choices. On Kāla, a ◎ cartouche marks the moment where each tale is told.

## Pictures (design v2)
- **Scenery by place type** (`src/art/scenery.ts`). The scene is chosen from the place's icon:
  - palaces, halls and forts: cusped arches on striped pillars, a toraṇa of hanging leaves, lamp stands, a patterned floor;
  - forests: Kalamkari "trees of life", birds, deer;
  - hermitages: a hut, a fire altar and deer;
  - rivers, lakes and the sea: the people stand on the near bank with the river behind, lotuses and fish;
  - mountains: layered peaks;
  - battlefields and camps: banners, arrows and tents.
- **Composed pictures:** up to five of the cast, each drawn with their look at that moment's story time and their pose for the moment, standing on the ground line and facing each other.
- **Hand-drawn pictures:** for assembly moments and a few others (e.g. Hanumān, the golden swan). They ask for people by id (`src/art/looks.ts`), so every person looks the same in every picture, including the two painted scroll scenes.

## Figure library (design v2, `src/art/figure.ts`)
One function draws everyone. The options are:
- **Ages:** baby (swaddled; can lie in a basket), child, teen, adult, old (white hair, wrinkles, a slight stoop). Men and women at every age.
- **Hair:** topknot, matted jaṭā (ascetics), long, child's side-locks, shaved with a śikhā, bun with a jasmine ring, braid with a tassel, loose.
- **Crowns:** tall kirīṭa, Kṛṣṇa's crown with a peacock feather, mukuṭa, queen's tiara, diadem (young royals), turban with a plume; a halo for the divine.
- **Jewellery:**
  - **ascetic:** rudrākṣa-style beads;
  - **simple:** a necklace, ear studs and bangles;
  - **royal:** kuṇḍala ear-rings, pearl and madder strands with a pendant, armlets, bangles, a jewelled belt and anklets;
  - **women** also wear a nose ring, a bindi, jhumka ear-rings and, when royal, a maang-tikka.
- **Garments:**
  - dhoti with a pleated fall and a zigzag hem;
  - short dhoti (children, workers, disguises);
  - bark cloth (exile and the forest);
  - loincloth (sages);
  - sari with its pallu over the shoulder;
  - lehenga (girls, dancers);
  - widow's white with a veil;
  - an uttarīya shawl and the sacred thread for men;
  - armour scales.
- **Patterns:** dots, stripes, checks, floral buti, plain.
- **Poses:** bow (with an arrow), mace, reins, dice, point, plead, fist, grab, namaste, blessing, mourning, cradling a baby, staff, sword, spear, discus, conch, garland, water pot, a baby in a basket, Yama's noose. The figure can also be seated, kneeling or walking.
- **Faces:** an almond eye with kohl, a blindfold (Gāndhārī) or closed eyes (Dhṛtarāṣṭra), a short or long beard, a moustache, and a Vaiṣṇava tilak, Śaiva ash lines or a bindi.

**People's looks** live in `people.json`: an adult look plus **life stages** by story time. For example:
- the Pāṇḍavas are babies, then children, then teens before the tournament;
- they wear bark cloth in exile;
- in the hidden year they wear disguises: Kaṅka, the cook, Bṛhannaḍā, the horse-keeper and the cowherd;
- they grow old after the war;
- Kuntī wears a widow's white from Pāṇḍu's death;
- Karṇa wears his armour until he gives it to Indra;
- Aśvatthāmā loses his jewel.

**Poses per moment** are set on the cast in each moment's frontmatter (`pose`, `seated`).

## Scene page
- **Header:** parva · place, title, Devanagari title, intro, tappable portraits (shown at the person's age in that scene, with their name on hover or focus), the "🗣 Told by …" label, and the **Sources & tellings** drawer (CE reference marked unverified, variant tier, debate note, assembly absences, who is telling it, when it is told if out of order, place certainty).
- **Captions:** a **"who is speaking" chip** and the portraits of the characters in that beat. Progress dots can be tapped. Cue: "scroll ↓ to unroll · scroll ↑ to go back".
- **Navigation:** a breadcrumb return bar (up to three steps plus "↩ Return to …"), an inline optional note after a choice ("You followed Karṇa. Why?"), and a first-visit hint: "Tap a face to follow their story".
- **End-of-scene choices** are generated (character or place only, always forward in time).

## Maps (top right, full screen)
- **Kāla:** the river chart in story order, with patterned identity lines, focus on the current cast, ✦ assembly moments, ◎ told-tale cartouches, a "now" lamp, and tappable place labels. Hovering any line, dot, moment or medallion names it.
- **Deśa:** the illustrated land map with fog, a trail, and dashed rings for traditional locations; the cartouche shows "n lands walked".
- **Pātra:** portraits, shown as silhouettes until met, with a count of moments walked.
- **Mārga** (path and notes) and **Smṛti** (bookmarks).

## Still to implement in their sprints
- Kāla focus+context: ≤ 8 named lines, family ribbons, zoom, collapsed rows (Sprint 6).
- The tellings comparison drawer (Sprint 7).
- Scroll-animated ("built") versions of the drafted pages, using the figure library (Sprints 9–11, Claude-drawn).
