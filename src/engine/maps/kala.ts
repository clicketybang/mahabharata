/* KĀLA — the river of lives: one line per person through places (rows) and moments (columns).
   Sprint 6 (focus + context): at most 8 named lines by default (the scene's people, anyone followed, the era's main
   threads), everyone else gathered into family ribbons that unfold on tap; "All lines" shows everyone; three zoom
   levels (eras → books → moments); rows with nothing in view shrink to a labelled hairline. */
import { tlog } from "../testlog";
import { C, defs } from "../../art/palette";
import { placeIcon } from "../../art/places";
import { story, progress, ui, store } from "../state";
import { headSVG, placeName } from "../badges";
import { $ } from "../util";
import { siteOf } from "../data";
import { nodeInfo, placeInfo, showInfo } from "./index";

/** per column: the site (Kāla row) this person is in, or null once their thread has ended */
function lifeAt(pid: string, TL: typeof story.timeline): (string | null)[] {
  const p = story.people[pid], home = siteOf(p.home); let last = home;
  return TL.map(n => {
    if (p.death != null && n.t > p.death) return null;
    if (n.cast.includes(pid)) { last = siteOf(n.place); return last; }
    if (p.returnsHome) last = home;
    return last;
  });
}

/* ---------- Sprint 6: focus + context, ribbons, zoom, collapsing rows ---------- */
export type Zoom = "eras" | "parvas" | "moments";
const ZOOMS: Zoom[] = ["eras", "parvas", "moments"];
const MAX_NAMED = 8;

/** the zoom level, remembered on the device; phones open at the era level (D7) */
export function kalaZoom(): Zoom {
  const z = store.get<string>("m6.kalaZoom", "");
  return (ZOOMS as string[]).includes(z) ? (z as Zoom) : innerWidth < 700 ? "eras" : "moments";
}
/** show every line by name, or only the few that matter here (D3) */
export const allLines = (): boolean => store.get<boolean>("m6.allLines", false);
let centreOn: number | null = null; // a moment index to centre after a zoom
let visibleRows: Set<string> | null = null;
let focusAfter: string | null = null; // keep keyboard focus on what the reader acted on when the chart redraws
let seekPerson: string | null = null;
let keepFocusQuiet = false; // after following someone from the menu, bring their line into view // rows with something in view (D6); null = not measured yet

export function setKalaZoom(z: Zoom, aroundMoment?: number): void {
  tlog("kala-zoom", { to: z }); store.set("m6.kalaZoom", z); centreOn = aroundMoment ?? null; visibleRows = null; renderKala();
}
const zoomBy = (d: 1 | -1) => { const k = ZOOMS.indexOf(kalaZoom()) + d; if (k >= 0 && k < ZOOMS.length) setKalaZoom(ZOOMS[k], centreIndex()); };
let lastCentre = -1;
const centreIndex = (): number | undefined => (lastCentre >= 0 ? lastCentre : undefined);

interface Col { idxs: number[]; label: string }

/* Sprint 6 perf: a portrait is one <image> of a cached, self-contained SVG, not ~180 inline nodes (each head carried
   its own pattern defs); the screen-reader list is rebuilt only when what it says changes */
const heads = new Map<string, string>();
const headURL = (pid: string): string => {
  const k = `${pid}@${story.node[ui.current]?.t ?? ""}`; let u = heads.get(k);
  if (!u) { let svg = headSVG(pid); if (!svg.includes("xmlns=")) svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '); u = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; heads.set(k, u); }
  return u;
};
let textKey = "";

export function renderKala(): void {
  const TL = story.timeline, BAND_ORDER = story.bandOrder, PEOPLE = story.people, NODE = story.node;
  const zoom = kalaZoom(), agg = zoom !== "moments";
  // columns: one per moment, or one per era / per book (consecutive moments grouped)
  const cols: Col[] = [];
  TL.forEach((n, i) => {
    const key = zoom === "eras" ? n.era : zoom === "parvas" ? (story.scenes[n.id]?.parva ?? n.era) : n.id;
    const last = cols.at(-1);
    if (agg && last && last.label === key) last.idxs.push(i); else cols.push({ idxs: [i], label: zoom === "moments" ? n.title : key });
  });
  const colOf = (i: number) => cols.findIndex(c => c.idxs.includes(i));
  // a group's home row: where most of its moments happen
  const modal = (c: Col): string => { const t = new Map<string, number>(); c.idxs.forEach(i => { const x = siteOf(TL[i].place); t.set(x, (t.get(x) ?? 0) + 1); }); return [...t].sort((a, b) => b[1] - a[1])[0][0]; };
  const curIdx = TL.findIndex(n => n.id === ui.current), curCol = curIdx >= 0 ? colOf(curIdx) : -1;

  // who gets a named line (D3): the current scene's people, anyone followed or unfolded, then the era's main threads
  const order = Object.keys(PEOPLE).filter(p => !PEOPLE[p].minor); // one-scene figures get no line
  let named: string[];
  if (allLines()) named = order;
  else {
    const want: string[] = [];
    const add = (p?: string | null) => { if (p && order.includes(p) && !want.includes(p)) want.push(p); };
    add(ui.kalaHL);
    (NODE[ui.current]?.cast ?? []).filter(c => order.includes(c)).sort((a, b) => Number(!!PEOPLE[b].principal) - Number(!!PEOPLE[a].principal)).forEach(add);
    const era = NODE[ui.current]?.era;
    const count = (p: string) => TL.filter(n => (!era || n.era === era) && n.cast.includes(p)).length;
    order.filter(p => PEOPLE[p].principal).sort((a, b) => count(b) - count(a)).forEach(p => { if (want.length < MAX_NAMED) add(p); });
    named = want.slice(0, Math.max(MAX_NAMED, want.indexOf(ui.kalaHL ?? "") + 1));
    order.filter(p => ui.kalaFamilies.includes(PEOPLE[p].family) || (ui.kalaFamilies.includes("_others") && !want.includes(p))).forEach(p => { if (!named.includes(p) && (ui.kalaFamilies.includes(PEOPLE[p].family) || ui.kalaFamilies.includes("_others"))) named.push(p); });
  }
  const isNamed = new Set(named);

  // where everyone is, per moment, then per column (a group: where they mostly were; else where they last were)
  const lives = Object.fromEntries(order.map(p => [p, lifeAt(p, TL)]));
  const siteAt = (p: string, c: Col): string | null => {
    const here = c.idxs.filter(i => TL[i].cast.includes(p)).map(i => siteOf(TL[i].place));
    if (here.length) { const tally = new Map<string, number>(); here.forEach(x => tally.set(x, (tally.get(x) ?? 0) + 1)); return [...tally].sort((a, b) => b[1] - a[1])[0][0]; }
    for (let k = c.idxs.length - 1; k >= 0; k--) { const v = lives[p][c.idxs[k]]; if (v) return v; }
    return null;
  };
  const S: Record<string, (string | null)[]> = Object.fromEntries(order.map(p => [p, cols.map(c => siteAt(p, c))]));
  // ribbons (D4): people without a named line, gathered by family line; each ribbon follows where most of them are
  // a family with fewer than 3 people left over joins one "Others" ribbon, so the chart isn't striped with tiny ribbons
  const unnamed = order.filter(p => !isNamed.has(p)), famCount = new Map<string, number>();
  unnamed.forEach(p => famCount.set(PEOPLE[p].family, (famCount.get(PEOPLE[p].family) ?? 0) + 1));
  const famOf = (p: string) => ((famCount.get(PEOPLE[p].family) ?? 0) >= 3 ? PEOPLE[p].family : "_others");
  const famName = (f: string) => (f === "_others" ? "Others" : story.families[f]?.name ?? f), famPattern = (f: string) => (f === "_others" ? "1 5" : story.families[f]?.pattern ?? "");
  const ribbonFams = [...new Set(unnamed.map(famOf))].sort((a, b) => Number(a === "_others") - Number(b === "_others"));
  const R: Record<string, { site: string | null; n: number }[]> = Object.fromEntries(ribbonFams.map(f => [f, cols.map((_, c) => {
    const tally = new Map<string, number>(); order.filter(p => !isNamed.has(p) && famOf(p) === f).forEach(p => { const x = S[p][c]; if (x) tally.set(x, (tally.get(x) ?? 0) + 1); });
    const best = [...tally].sort((a, b) => b[1] - a[1])[0]; return { site: best?.[0] ?? null, n: [...tally.values()].reduce((a, b) => a + b, 0) };
  })]));

  // geometry
  const sc = $("#kalaScroll"), avail = sc.clientHeight || 700;
  const colW = zoom === "moments" ? (innerWidth < 700 ? 96 : 118) : zoom === "parvas" ? (innerWidth < 700 ? 110 : 150) : (innerWidth < 700 ? 120 : 170);
  const x0 = 70, y0 = 92, W = x0 * 2 + colW * Math.max(1, cols.length - 1), X = (c: number) => x0 + c * colW;
  // rows with something in view keep their height; the rest shrink to a labelled hairline (D6)
  const target = centreOn != null ? colOf(centreOn) : curCol >= 0 ? curCol : 0;
  const vw = sc.clientWidth || innerWidth;
  const viewL = visibleRows ? sc.scrollLeft : Math.max(0, X(target) - vw / 2), c0 = Math.max(0, Math.floor((viewL - x0) / colW) - 1), c1 = Math.min(cols.length - 1, Math.ceil((viewL + vw - x0) / colW) + 1);
  const used = new Set<string>();
  for (let c = c0; c <= c1; c++) {
    named.forEach(p => { const x = S[p][c]; if (x) used.add(x); });
    ribbonFams.forEach(f => { const x = R[f][c].site; if (x) used.add(x); });
    if (agg) used.add(modal(cols[c])); else cols[c].idxs.forEach(i => used.add(siteOf(TL[i].place)));
  }
  if (ui.kalaPlace) used.add(ui.kalaPlace);
  visibleRows = used;
  const live = BAND_ORDER.filter(pl => used.has(pl)).length || 1, THIN = 12;
  const bandH = Math.max(agg ? 34 : 40, Math.min(84, (avail - y0 - 18 - THIN * (BAND_ORDER.length - live)) / live));
  const rowH = (pl: string) => (used.has(pl) ? bandH : THIN);
  const rowTop: Record<string, number> = {}; let yy = y0; BAND_ORDER.forEach(pl => { rowTop[pl] = yy; yy += rowH(pl); });
  const H = yy + 64, BY = (pl: string) => rowTop[pl] + rowH(pl) / 2;

  // positions: named lines spread inside their row; ribbons run along the lower part of the row
  const P: Record<string, ([number, number] | null)[]> = Object.fromEntries(named.map(p => [p, cols.map(() => null)]));
  cols.forEach((_, c) => {
    const bySite = new Map<string, string[]>();
    named.forEach(p => { const pl = S[p][c]; if (pl) { if (!bySite.has(pl)) bySite.set(pl, []); bySite.get(pl)!.push(p); } });
    bySite.forEach((here, pl) => here.forEach((p, k) => { P[p][c] = [X(c), BY(pl) - 6 + (k - (here.length - 1) / 2) * Math.min(9, (rowH(pl) - 16) / Math.max(1, here.length))]; }));
  });
  const pos = (pid: string, c: number): [number, number] | null => P[pid]?.[c] ?? null;
  // ribbons that share a row in a column stack upward from the row's floor, so their bands and labels don't sit on each other
  const rpos = (f: string, c: number): [number, number] | null => {
    const r = R[f][c]; if (!r.site) return null;
    const k = ribbonFams.filter(g => R[g][c].site === r.site).indexOf(f);
    return [X(c), rowTop[r.site] + rowH(r.site) - 9 - k * Math.min(13, (rowH(r.site) - 12) / 3)];
  };
  const curve = (a: number[], b: number[]) => `M${a[0]} ${a[1]} C ${a[0] + colW * .5} ${a[1]}, ${b[0] - colW * .5} ${b[1]}, ${b[0]} ${b[1]}`;

  let s = `${defs()}<rect width="${W}" height="${H}" fill="${C.paper}"/>`;
  BAND_ORDER.forEach((pl, b) => { s += `<rect x="0" y="${rowTop[pl]}" width="${W}" height="${rowH(pl)}" fill="${pl === ui.kalaPlace ? C.ochreL : (b % 2 ? C.paper2 : C.paper)}" opacity="${pl === ui.kalaPlace ? .45 : .6}"/>`; });
  // eras ribbon (at the era level the columns ARE the eras)
  const eras: { e: string; a: number; b: number }[] = [];
  cols.forEach((col, c) => { const e = TL[col.idxs[0]].era, last = eras.at(-1); if (!last || last.e !== e) eras.push({ e, a: c, b: c }); else last.b = c; });
  eras.forEach((r, k) => { const a = X(r.a) - colW / 2 + 6, b = X(r.b) + colW / 2 - 6; s += `<path d="M${a} 26 H${b}" stroke="${k % 2 ? C.gold : C.rose}" stroke-width="10" stroke-linecap="round" opacity=".55"/><text x="${(a + b) / 2}" y="50" text-anchor="middle" style="font-family:var(--fl)" font-size="15" fill="${C.ink}" opacity=".8">${r.e}</text>`; });
  if (zoom === "parvas") cols.forEach((col, c) => { s += `<text x="${X(c)}" y="68" text-anchor="middle" style="font-family:var(--fl)" font-size="12" fill="${C.muted}">${col.label.replace(/ Parva$/, "")}</text>`; });
  // ◎ tales told
  Object.values(story.tales).filter(t => t.part === 1).forEach(t => {
    const i = TL.findIndex(n => n.id === t.told_in); if (i < 0) return; const c = colOf(i);
    const name = t.tale_title.replace(/^The Tale of /, ""), w = 22 + name.length * 7.5, ty = zoom === "parvas" ? 74 : 56;
    s += `<g class="ktale" data-tale-open="${t.id}" data-tip="◎ ${t.tale_title}, told by ${PEOPLE[t.teller].n}" role="button" tabindex="0" aria-label="Open ${t.tale_title}, told by ${PEOPLE[t.teller].n} to ${PEOPLE[t.listener].n}" style="cursor:pointer"><rect x="${X(c) - w / 2 + (agg ? 30 : 0)}" y="${ty}" width="${w}" height="20" rx="10" fill="${C.paper}" stroke="${C.indigo}" stroke-width="1.6"/><text x="${X(c) + (agg ? 30 : 0)}" y="${ty + 14.5}" text-anchor="middle" style="font-family:var(--fl)" font-size="12.5" fill="${C.indigo}">◎ ${name}</text></g>`;
  });
  // "now" lamp
  if (curCol >= 0) s += `<line class="pulse" x1="${X(curCol)}" x2="${X(curCol)}" y1="${y0}" y2="${H - 64}" stroke="${C.ochreL}" stroke-width="2" stroke-dasharray="3 6"/><g transform="translate(${X(curCol)} ${y0 - 4})"><circle r="16" fill="url(#lampG)"/><path d="M-9 0 h18 q-2 7 -9 7 q-7 0 -9 -7z" fill="${C.madder}" stroke="${C.iron}"/><path d="M0 -1 q-5 -7 0 -14 q5 7 0 14z" fill="${C.ochreL}"/></g>`;

  // ribbons first (underneath): one soft band per family, labelled, tap to unfold into named lines
  ribbonFams.forEach(f => {
    let d = ""; const pts: [number, number][] = [];
    for (let c = 0; c < cols.length; c++) { const a = rpos(f, c); if (a) pts.push(a); const b = c + 1 < cols.length ? rpos(f, c + 1) : null; if (a && b) d += curve(a, b) + " "; }
    if (!pts.length) return;
    const members = unnamed.filter(p => famOf(p) === f), name = famName(f), label = `${name} · ${members.length}`, lw = label.length * 6.6 + 16;
    // the label repeats along the ribbon, so it is in view wherever the reader has scrolled
    let tags = "", more = ""; let lastX = pts[0][0] - 820 + (ribbonFams.indexOf(f) % 4) * 170; // staggered so neighbouring ribbons label in different places
    pts.forEach(q => { if (q[0] - lastX >= 820) { const tag = `<rect x="${q[0] + 22}" y="${q[1] - 10}" width="${lw}" height="20" rx="10" fill="${C.paper}" stroke="${C.muted}" stroke-width="1.2"/><text x="${q[0] + 30}" y="${q[1] + 4.5}" style="font-family:var(--fl)" font-size="12" fill="${C.ink}">${label}</text>`; if (tags) more += tag; else tags = tag; lastX = q[0]; } });
    s += `<g class="kribbon" data-family="${f}" data-tip="${name}: ${members.map(p => PEOPLE[p].n).join(", ")} — tap to show their lines" role="button" tabindex="0" aria-label="${label}: ${members.length === 1 ? "one person" : `${members.length} people`} grouped — ${members.map(p => PEOPLE[p].n).join(", ")}. Show their lines" style="cursor:pointer">`
      + (d ? `<path d="${d}" fill="none" stroke="${C.muted}" stroke-width="11" stroke-linecap="round" opacity=".18"/><path d="${d}" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="${famPattern(f)}" opacity=".55"/>` : "")
      + tags + `</g>` + (more ? `<g class="kribbon-more" data-family="${f}" aria-hidden="true" style="cursor:pointer">${more}</g>` : "");
  });

  // named lines: dim base, then identity colour + pattern where walked
  let base = "", lit = "";
  const focusSet = new Set(NODE[ui.current]?.cast || order);
  named.forEach(pid => {
    const col = PEOPLE[pid].line, hl = !ui.kalaHL || ui.kalaHL === pid, inFocus = focusSet.has(pid) || !!ui.kalaHL || allLines();
    const seenC = cols.map((cl, c) => cl.idxs.some(i => progress.visited.has(TL[i].id) && TL[i].cast.includes(pid)) ? c : -1).filter(c => c >= 0), lo = Math.min(...seenC), hi = Math.max(...seenC);
    seenC.forEach(c => { const p = pos(pid, c); if (p) lit += `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${col}" opacity="${hl && inFocus ? .9 : .1}" filter="url(#glow)"/>`; });
    let dBase = "", dLit = "";
    for (let c = 0; c < cols.length - 1; c++) {
      const a = pos(pid, c), b = pos(pid, c + 1); if (!a || !b) continue;
      dBase += curve(a, b) + " ";
      if (seenC.length && c >= lo && c < hi) dLit += curve(a, b) + " ";
    }
    // a followed person's whole river shows in their colour (walked parts brighter, below); everyone else stays muted
    if (dBase) base += ui.kalaHL === pid
      ? `<path class="kline" data-tip="${PEOPLE[pid].n}" d="${dBase}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="${PEOPLE[pid].dash ? "butt" : "round"}" ${PEOPLE[pid].dash ? `stroke-dasharray="${PEOPLE[pid].dash}"` : ""} opacity=".6"/>`
      : `<path class="kline" data-tip="${PEOPLE[pid].n}" d="${dBase}" fill="none" stroke="${C.muted}" stroke-width="3" stroke-linecap="round" opacity="${hl ? (inFocus ? .95 : .45) : .15}"/>`;
    if (dLit) lit += `<path data-tip="${PEOPLE[pid].n}" d="${dLit}" fill="none" stroke="${col}" stroke-width="${ui.kalaHL === pid ? 6 : 4.5}" stroke-linecap="${PEOPLE[pid].dash ? "butt" : "round"}" ${PEOPLE[pid].dash ? `stroke-dasharray="${PEOPLE[pid].dash}"` : ""} opacity="${hl ? (inFocus ? 1 : .35) : .12}"/>`;
    if (PEOPLE[pid].death != null) {
      const lc = S[pid].map(Boolean).lastIndexOf(true), d = pos(pid, lc);
      if (d && lives[pid].at(-1) == null) lit += `<g opacity="${hl ? 1 : .15}"><path d="M${d[0] + 10} ${d[1] - 6} l 10 6 l -10 6" fill="none" stroke="${col}" stroke-width="3"/><circle cx="${d[0] + 26}" cy="${d[1]}" r="4" fill="${C.madder}" stroke="${C.ink}" stroke-width="1"/></g>`;
    }
  });
  s += base + lit;

  // moments (pills), or at the era / book level one pill per group that zooms in
  const dotD: Record<string, string> = {};
  cols.forEach((col, c) => {
    const present = named.filter(p => col.idxs.some(i => TL[i].cast.includes(p)));
    const dots = present.map(p => [p, pos(p, c)] as const).filter((d): d is readonly [string, [number, number]] => !!d[1]), ps = dots.map(d => d[1]);
    if (!ps.length) col.idxs.forEach(i => ps.push([X(c), BY(siteOf(TL[i].place))]));
    dots.forEach(([p, q]) => { dotD[p] = (dotD[p] ?? "") + `M${q[0] - 4.5} ${q[1]}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0`; });
    const ys = ps.map(p => p[1]), top = Math.min(...ys) - 12, bot = Math.max(...ys) + 12;
    if (!agg) {
      const n = TL[col.idxs[0]], seen = progress.visited.has(n.id), cur = n.id === ui.current;
      const fill = seen ? C.gold : C.paper2, dash = n.status === "drafted" ? "5 4" : "";
      s += `<g class="knode" data-node="${n.id}" data-tip="${n.title} · ${placeName(n.place)}" role="button" tabindex="0" aria-label="${n.title}, ${placeName(n.place)} — ${seen ? "walked" : n.status}" opacity="${ui.kalaPlace && siteOf(n.place) !== ui.kalaPlace ? .3 : 1}"><rect x="${X(c) - 15}" y="${top}" width="30" height="${bot - top}" rx="15" fill="${fill}" fill-opacity="${seen ? .35 : .7}" stroke="${C.gold}" stroke-width="${cur ? 4 : 2}" ${dash ? `stroke-dasharray="${dash}"` : ""}/>
        ${story.assembly.has(n.id) ? `<g transform="translate(${X(c)} ${top - 14})"><path d="M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6Z" fill="${C.madder}" stroke="${C.iron}" stroke-width="1"/></g>` : n.status === "built" ? `<circle cx="${X(c)}" cy="${top - 10}" r="5" fill="${C.ochreL}" stroke="${C.iron}"/>` : ""}
        </g>`;
    } else {
      const home = modal(col), atHome = dots.filter(([p]) => S[p][c] === home).map(d => d[1][1]);
      const gt = atHome.length ? Math.min(...atHome) - 12 : BY(home) - 14, gb = atHome.length ? Math.max(...atHome) + 12 : BY(home) + 14;
      const walked = col.idxs.filter(i => progress.visited.has(TL[i].id)).length, asm = col.idxs.filter(i => story.assembly.has(TL[i].id)).length, cur = col.idxs.includes(curIdx);
      s += `<g class="kgroup" data-zoomto="${col.idxs[0]}" data-tip="${col.label}: ${col.idxs.length} moments${walked ? `, ${walked} walked` : ""}, mostly at ${placeName(modal(col))} — zoom in" role="button" tabindex="0" aria-label="${col.label}: ${col.idxs.length} moments, ${walked} walked${asm ? `, ${asm} where every thread meets` : ""}. Zoom in" style="cursor:zoom-in"><rect x="${X(c) - 17}" y="${gt}" width="34" height="${gb - gt}" rx="17" fill="${walked ? C.gold : C.paper2}" fill-opacity="${walked ? .35 : .7}" stroke="${C.gold}" stroke-width="${cur ? 4 : 2}"/><rect x="${X(c) + 20}" y="${(gt + gb) / 2 - 9}" width="48" height="18" rx="9" fill="${C.paper}" stroke="${C.gold}" stroke-width="1.2"/><text x="${X(c) + 44}" y="${(gt + gb) / 2 + 4.5}" text-anchor="middle" style="font-family:var(--fl)" font-size="12.5" fill="${C.ink}">${col.idxs.length}${asm ? ` ✦${asm}` : ""}</text></g>`;
    }
  });
  s += `<g>${Object.entries(dotD).map(([p, d]) => `<path data-tip="${PEOPLE[p].n}" d="${d}" fill="${PEOPLE[p].line}" stroke="${C.iron}" stroke-width="1"/>`).join("")}</g>`;
  // portrait medallions at the start of each named line
  named.forEach(pid => {
    const first = S[pid].findIndex(Boolean), p = pos(pid, first); if (!p) return;
    const medOp = ui.kalaHL ? (ui.kalaHL === pid ? 1 : .35) : 1, full = ui.kalaHL ? ui.kalaHL === pid : focusSet.has(pid) || named.length <= MAX_NAMED;
    s += `<g data-person="${pid}" data-tip="${PEOPLE[pid].n}" role="button" tabindex="0" aria-label="${ui.kalaHL === pid ? "Show all lives" : `Follow ${PEOPLE[pid].n}’s river`}" style="cursor:pointer" opacity="${medOp}"><circle cx="${p[0] - 40}" cy="${p[1]}" r="17" fill="${PEOPLE[pid].line}"/>${full ? `<image x="${p[0] - 56}" y="${p[1] - 16}" width="32" height="32" href="${headURL(pid)}"/>` : `<text x="${p[0] - 40}" y="${p[1] + 5}" text-anchor="middle" style="font-family:var(--fl)" font-size="15" fill="${C.paper}">${PEOPLE[pid].n.charAt(0)}</text>`}<circle cx="${p[0] - 40}" cy="${p[1]}" r="16" fill="none" stroke="${PEOPLE[pid].line}" stroke-width="3"/></g>`;
  });
  sc.innerHTML = `<svg id="kalaSvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`;

  // fixed place labels; a shrunk row keeps a small label
  const LW = innerWidth < 700 ? 46 : 132;
  let L = `<svg width="${LW}" height="${H}">${defs()}<rect width="${LW}" height="${H}" fill="${C.paper}"/>`;
  BAND_ORDER.forEach((pl, b) => {
    const y = BY(pl), thin = !used.has(pl);
    L += `<g data-kplace="${pl}" role="button" tabindex="0" aria-label="${story.places[pl].n}: show moments here" style="cursor:pointer"><rect x="0" y="${rowTop[pl]}" width="${LW}" height="${rowH(pl)}" fill="${pl === ui.kalaPlace ? C.ochreL : (b % 2 ? C.paper2 : C.paper)}" opacity="${pl === ui.kalaPlace ? .8 : .6}"/>`
      + (thin ? (LW < 60 ? "" : `<text x="10" y="${y + 3.5}" style="font-family:var(--fl)" font-size="9.5" fill="${C.muted}">${story.places[pl].short || placeName(pl)}</text>`)
        : `${placeIcon(story.places[pl].icon, 24, y, .62)}${LW < 60 ? "" : `<text x="44" y="${y + 5}" style="font-family:var(--fl)" font-size="13" fill="${C.ink}">${story.places[pl].short || placeName(pl)}</text>`}`) + `</g>`;
  });
  $("#kalaLabels").innerHTML = L + "</svg>";
  const room = LW - 48;
  $("#kalaLabels").querySelectorAll<SVGTextElement>("text").forEach(t => {
    const r = Number(t.getAttribute("x")) < 20 ? LW - 14 : room;
    if (t.getComputedTextLength() > r) { t.setAttribute("textLength", String(r)); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
  });
  $("#kalaLabels").onclick = e => {
    const g = (e.target as Element).closest<SVGGElement>("[data-kplace]"); if (!g) return;
    const pl = g.dataset.kplace ?? ""; ui.kalaPlace = ui.kalaPlace === pl ? null : pl; renderKala(); if (ui.kalaPlace) placeInfo(pl);
  };
  const lb = $("#kalaLabels");
  // scroll: keep labels in step; when scrolling stops, shrink / grow rows for what is now in view (D6)
  let idle = 0;
  sc.onscroll = () => {
    lb.scrollTop = sc.scrollTop;
    lastCentre = cols[Math.max(0, Math.min(cols.length - 1, Math.round((sc.scrollLeft + sc.clientWidth / 2 - x0) / colW)))]?.idxs[0] ?? -1;
    clearTimeout(idle);
    idle = window.setTimeout(() => { if (!$("#maps").classList.contains("on") || ui.mapTab !== "kala") return; const before = [...visibleRows ?? []].sort().join(); visibleRowsFor(); if ([...visibleRows ?? []].sort().join() !== before) { const l = sc.scrollLeft, t = sc.scrollTop; keepView = { l, t };
      // keep keyboard focus through the redraw
      const a = document.activeElement as HTMLElement | null, k = a && sc.contains(a) ? ["node", "person", "family", "zoomto", "taleOpen"].find(d => a.dataset?.[d] != null) : undefined;
      if (a && k) { focusAfter = `[data-${k.replace("taleOpen", "tale-open")}="${a.dataset[k]}"]`; keepFocusQuiet = true; }
      renderKala(); } }, 300);
  };
  const visibleRowsFor = () => {
    const vL = sc.scrollLeft, a = Math.max(0, Math.floor((vL - x0) / colW) - 1), b = Math.min(cols.length - 1, Math.ceil((vL + sc.clientWidth - x0) / colW) + 1), u = new Set<string>();
    for (let c = a; c <= b; c++) { named.forEach(p => { const x = S[p][c]; if (x) u.add(x); }); ribbonFams.forEach(f => { const x = R[f][c].site; if (x) u.add(x); }); if (agg) u.add(modal(cols[c])); else cols[c].idxs.forEach(i => u.add(siteOf(TL[i].place))); }
    if (ui.kalaPlace) u.add(ui.kalaPlace);
    visibleRows = u;
  };
  dragScroll(sc);
  if (keepView) { sc.scrollLeft = keepView.l; sc.scrollTop = keepView.t; keepView = null; }
  else sc.scrollLeft = Math.max(0, X(target) - sc.clientWidth / 2);
  if (seekPerson && P[seekPerson]) {
    // nearest column (to the one in view) where their line is drawn
    let best = -1; for (let d = 0; d < cols.length && best < 0; d++) { if (P[seekPerson][target + d]) best = target + d; else if (P[seekPerson][target - d]) best = target - d; }
    const q = best >= 0 ? P[seekPerson][best] : null;
    if (q) { sc.scrollLeft = Math.max(0, q[0] - sc.clientWidth / 2); sc.scrollTop = Math.max(0, q[1] - sc.clientHeight / 2); lb.scrollTop = sc.scrollTop; }
  }
  seekPerson = null;
  if (focusAfter) { const el = sc.querySelector<SVGGElement>(focusAfter.split(",").map(x => `#kalaSvg ${x}`).join(",")); focusAfter = null; (el ?? sc).focus({ preventScroll: !el || keepFocusQuiet }); keepFocusQuiet = false; }
  lastCentre = cols[target]?.idxs[0] ?? -1; centreOn = null;
  $("#kalaSvg").addEventListener("click", e => {
    // a person's dot sits on top of the moment's pill (so its name shows on hover); a click on it still opens the moment
    let t = e.target as Element;
    if (!t.closest("[data-node],[data-zoomto],[data-person],[data-family],[data-tale-open]")) t = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.closest("[data-node],[data-zoomto]")) ?? t;
    const n = t.closest<SVGGElement>("[data-node]"); if (n) { nodeInfo(n.dataset.node ?? ""); return; }
    const z = t.closest<SVGGElement>("[data-zoomto]"); if (z) { const i = Number(z.dataset.zoomto); focusAfter = `[data-zoomto="${i}"],[data-node="${TL[i].id}"]`; setKalaZoom(zoom === "eras" ? "parvas" : "moments", i); return; }
    const p = t.closest<SVGGElement>("[data-person]"); if (p) { tlog("kala-follow", { id: p.dataset.person }); ui.kalaHL = ui.kalaHL === p.dataset.person ? null : p.dataset.person ?? null; renderKala(); return; }
    const r = t.closest<SVGGElement>("[data-family]"); if (r) { const f = r.dataset.family ?? ""; tlog("kala-ribbon", { family: f, open: !ui.kalaFamilies.includes(f) }); const opening = !ui.kalaFamilies.includes(f); ui.kalaFamilies = opening ? [...ui.kalaFamilies, f] : ui.kalaFamilies.filter(x => x !== f); focusAfter = opening ? (f === "_others" ? "[data-person]" : order.filter(q => PEOPLE[q].family === f).map(q => `[data-person="${q}"]`).join(",") || null) : `[data-family="${f}"][role]`; renderKala(); return; }
    const tl = t.closest<SVGGElement>("[data-tale-open]"); if (tl) openTaleFromMaps(tl.dataset.taleOpen ?? "");
  });
  const tk = `${progress.visited.size}`; if (tk !== textKey) { $("#kalaText").innerHTML = kalaText(); textKey = tk; }
  $("#kalaLegend").innerHTML = legend(new Set([...named.map(p => PEOPLE[p].family), ...ribbonFams.filter(f => f !== "_others")]));
  syncZoomBar(named, order);
  if (ui.kalaHL) showInfo(`<div class="ic">${headSVG(ui.kalaHL)}</div><div class="tx"><b>${PEOPLE[ui.kalaHL].n}</b><span class="hand" style="color:var(--muted)">their river through time — tap a moment</span></div><button class="kbtn" data-soul="${ui.kalaHL}">Their story</button>`);
}
let keepView: { l: number; t: number } | null = null;

/** the zoom bar: − · Eras · Books · Moments · + · All lines */
function syncZoomBar(named: string[], everyone: string[]): void {
  const bar = document.getElementById("kalaZoom"); if (!bar) return;
  const z = kalaZoom(), PEOPLE = story.people;
  const sel = bar.querySelector<HTMLSelectElement>("#kalaFollow");
  if (sel) {
    const opt = (p: string) => `<option value="${p}"${ui.kalaHL === p ? " selected" : ""}>${PEOPLE[p].n}</option>`;
    const rest = everyone.filter(p => !named.includes(p)).sort((a, b) => PEOPLE[a].n.localeCompare(PEOPLE[b].n));
    sel.innerHTML = `<option value=""${ui.kalaHL ? "" : " selected"}>Follow…</option><optgroup label="On the chart now">${named.map(opt).join("")}</optgroup>${rest.length ? `<optgroup label="In the ribbons">${rest.map(opt).join("")}</optgroup>` : ""}`;
  }
  bar.querySelectorAll<HTMLButtonElement>("[data-zoom]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.zoom === z)));
  (bar.querySelector("[data-zoomstep='-1']") as HTMLButtonElement).disabled = z === "eras";
  (bar.querySelector("[data-zoomstep='1']") as HTMLButtonElement).disabled = z === "moments";
  bar.querySelector("[data-alllines]")?.setAttribute("aria-pressed", String(allLines()));
  if (bar.dataset.wired) return;
  bar.dataset.wired = "1";
  sel?.addEventListener("change", () => {
    const v = sel.value || null; tlog("kala-follow", { id: v, from: "menu" });
    ui.kalaHL = v; seekPerson = v; renderKala();
  });
  bar.addEventListener("click", e => {
    const b = (e.target as Element).closest<HTMLButtonElement>("button"); if (!b) return;
    if (b.dataset.zoom) setKalaZoom(b.dataset.zoom as Zoom, centreIndex());
    else if (b.dataset.zoomstep) zoomBy(Number(b.dataset.zoomstep) as 1 | -1);
    else if (b.hasAttribute("data-alllines")) { tlog("kala-all-lines", { on: !allLines() }); store.set("m6.allLines", !allLines()); renderKala(); }
  });
  // keyboard − and =, Ctrl/⌘ + wheel, and a two-finger pinch (D5)
  document.addEventListener("keydown", e => {
    if (!$("#maps").classList.contains("on") || ui.mapTab !== "kala") return;
    if ((e.target as Element).closest?.("input, textarea")) return;
    if (e.key === "-" || e.key === "_") { e.preventDefault(); zoomBy(-1); } else if (e.key === "=" || e.key === "+") { e.preventDefault(); zoomBy(1); }
  });
  const sc = $("#kalaScroll");
  sc.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomBy(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  const touches = new Map<number, [number, number]>(); let startD = 0;
  const dist = () => { const [a, b] = [...touches.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  sc.addEventListener("pointerdown", e => { if (e.pointerType !== "touch") return; touches.set(e.pointerId, [e.clientX, e.clientY]); if (touches.size === 2) startD = dist(); });
  sc.addEventListener("pointermove", e => {
    if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (touches.size === 2 && startD) { const r = dist() / startD; if (r > 1.35) { startD = 0; zoomBy(1); } else if (r < .74) { startD = 0; zoomBy(-1); } }
  });
  const end = (e: PointerEvent) => { touches.delete(e.pointerId); if (touches.size < 2) startD = 0; };
  sc.addEventListener("pointerup", end); sc.addEventListener("pointercancel", end);
}

/** open a told tale from the maps: close them, remember where the reader was, step into the tale */
function openTaleFromMaps(id: string): void {
  document.dispatchEvent(new CustomEvent("m5:opentale", { detail: id }));
}

/** family lines (D4): every member of a family shares a line pattern; colour is the individual */
function legend(shown: Set<string>): string {
  const used = [...shown];
  return `<div class="lg-t">line pattern = family line · colour = the person</div>` + used.map(f => {
    const fam = story.families[f]; if (!fam) return "";
    return `<div class="lg-r"><svg width="44" height="10"><path d="M2 5 H42" stroke="${C.iron}" stroke-width="3.5" stroke-dasharray="${fam.pattern}"/></svg><span>${fam.name}</span></div>`;
  }).join("");
}

/** the same chart as text, for screen readers: each person's moments in story order */
function kalaText(): string {
  const PEOPLE = story.people;
  const frames = `<h3>Tales told</h3><ul>${Object.values(story.tales).filter(t => t.part === 1).map(t => `<li>${t.tale_title}: told by ${PEOPLE[t.teller].n} to ${PEOPLE[t.listener].n} in “${story.node[t.told_in].title}”, ${t.of} parts</li>`).join("")}</ul>`;
  return `<h2>Kāla, the river of time, as a list</h2><p>Each person’s moments in story order. ✦ marks an assembly moment, where every thread meets.</p>${frames}`
    + Object.keys(PEOPLE).map(pid => {
      const mine = story.timeline.filter(n => n.cast.includes(pid));
      const ended = PEOPLE[pid].death != null ? ` Their thread ends after “${mine.at(-1)?.title}”.` : "";
      return `<h3>${PEOPLE[pid].n} (${story.families[PEOPLE[pid].family]?.name ?? ""})</h3><ol>${mine.map(n => `<li>${story.assembly.has(n.id) ? "✦ " : ""}${n.title}, ${story.places[n.place].n}${progress.visited.has(n.id) ? " (walked)" : n.status === "unwritten" ? " (not yet painted)" : ""}</li>`).join("")}</ol><p>${ended}</p>`;
    }).join("");
}

/** mouse drag-to-pan (touch uses native scrolling) */
function dragScroll(el: HTMLElement): void {
  let d: { x: number; y: number; l: number; t: number; m: boolean } | null = null;
  el.onpointerdown = e => { if (e.pointerType !== "mouse") return; d = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, m: false }; };
  el.onpointermove = e => {
    if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 5) { d.m = true; el.classList.add("drag"); }
    el.scrollLeft = d.l - dx; el.scrollTop = d.t - dy;
  };
  el.onpointerup = el.onpointerleave = () => { el.classList.remove("drag"); setTimeout(() => { d = null; }, 0); };
  el.addEventListener("click", e => { if (d && d.m) { e.stopPropagation(); e.preventDefault(); } }, true);
}
