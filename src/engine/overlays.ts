/* Overlays: a character's story (Rule 6), the Sources & tellings drawer, the note modal and the toast. */
import { story, progress, ui } from "./state";
import { headSVG, placeBadge, placeName } from "./badges";
import { placePath } from "./data";
import { iconClose, iconReturn } from "../art/icons";
import { openMaps } from "./maps";
import { openOverlay, closeOverlay } from "./focus";
import { $, $opt } from "./util";

/* ---------- SOUL — one character's story, in order, marked where you were ---------- */
export function openSoul(pid: string, fromId: string): void {
  const p = story.people[pid], from = story.node[fromId];
  const mine = story.timeline.filter(n => n.cast.includes(pid));
  // the moment that matches where the reader was in the overall story
  const here = mine.find(n => n.id === fromId) || (from ? mine.find(n => n.t >= from.t) : null) || null;
  const hereNote = here && from && here.id !== fromId ? (here.t > from.t ? "next for them after where you were" : "") : "you are here in the story";
  let html = `<div class="shead" style="--c:${p.line}"><div class="face">${headSVG(pid)}</div><div><h3>${p.n}</h3><div class="dev">${p.dev}</div><p>${p.bio}</p>
    <div class="acts"><button class="kbtn" id="soulRiver">Their river in Kāla</button>${from ? `<button class="kbtn" id="soulBack">${iconReturn} Back to ${from.title.split(" —")[0]}</button>` : ""}</div></div>
    <button class="sclose" id="soulClose" aria-label="Close">${iconClose}</button></div><div class="sbody" id="sbody"><div class="sline" style="--c:${p.line}">`;
  let era = "";
  mine.forEach(n => {
    if (n.era !== era) { era = n.era; html += `<div class="sera">${era}</div>`; }
    const unw = n.status === "unwritten", isHere = here && n.id === here.id, seen = progress.visited.has(n.id);
    const others = n.cast.filter(c => c !== pid);
    html += `<button class="smo ${unw ? "unw" : ""} ${isHere ? "here" : ""}" ${unw ? "disabled" : `data-go="${n.id}"`} id="smo-${n.id}" style="--c:${p.line}">
      <span class="pin">${placeBadge(n.place)}</span>${seen ? `<span class="tick">✓ walked</span>` : ""}
      <b>${n.title}${story.assembly.has(n.id) ? ` <span class="cert" title="Every thread passes through this moment">✦ assembly</span>` : ""}</b><div class="meta">${placeName(n.place)}${others.length ? " · with " + others.map(c => story.people[c].n).join(", ") : " · alone"}</div>
      ${isHere ? `<span class="youare">◉ ${hereNote}</span>` : ""}${unw ? `<div class="meta" style="font-family:var(--fl)">not yet painted</div>` : ""}</button>`;
  });
  if (p.death != null) html += `<div class="sdeath">✦ Here ${p.n}’s thread ends.</div>`;
  html += `</div></div>`;
  const el = $("#soul"); el.innerHTML = html; el.setAttribute("aria-label", `${p.n}’s story`);
  openOverlay(el, here ? "#smo-" + here.id : "#soulClose");
  $("#soulClose").onclick = () => closeOverlay(el);
  const back = $opt("#soulBack"); if (back) back.onclick = () => closeOverlay(el);
  $("#soulRiver").onclick = () => { closeOverlay(el); ui.kalaHL = pid; ui.kalaPlace = null; openMaps("kala"); };
  if (here) requestAnimationFrame(() => document.getElementById("smo-" + here.id)?.scrollIntoView({ block: "center" }));
}

/* ---------- SOURCES & TELLINGS ---------- */
const PARVAS = ["", "Ādi", "Sabhā", "Āraṇyaka", "Virāṭa", "Udyoga", "Bhīṣma", "Droṇa", "Karṇa", "Śalya", "Sauptika", "Strī", "Śānti", "Anuśāsana", "Āśvamedhika", "Āśramavāsika", "Mausala", "Mahāprasthānika", "Svargārohaṇa"];
/** 6014 → "Bhīṣma Parva 6.14"; past book 18 → after the epic (the Harivaṃśa) */
function tellingLabel(tn: number): string {
  const p = Math.floor(tn / 1000), a = Math.round((tn - p * 1000) * 10) / 10;
  return p >= 1 && p <= 18 ? `${PARVAS[p]} Parva ${p}.${a < 1 ? "opening" : a}` : "after the epic (the Harivaṃśa)";
}

export function openSources(id: string): void {
  const m = story.meta[id], n = story.node[id], cert = story.cert[n.place] || "textual";
  $("#drawer").innerHTML = `<button class="x" id="drawerClose" aria-label="Close">${iconClose}</button><h4>Sources & tellings</h4><div style="color:var(--muted)">${n.title}</div>
   <div class="row"><div class="lab">Critical Edition reference</div><div>${m?.ce || "—"}<span class="unv">unverified</span></div></div>
   <div class="row"><div class="lab">Which layer of the text</div>${story.tiers.map((t, i) => `<span class="tier ${i === (m?.tier ?? 0) ? "on" : ""}">${t}</span>`).join("")}</div>
   ${m?.debate ? `<div class="row"><div class="lab">Where scholars and tellings differ</div><div>${m.debate}</div></div>` : ""}
   ${m?.absent.length ? `<div class="row"><div class="lab">✦ An assembly moment — not here, and why</div><ul class="absent">${m.absent.map(a => `<li><b>${story.people[a.id]?.n ?? a.id}</b> — ${a.reason}</li>`).join("")}</ul></div>` : ""}
   <div class="row"><div class="lab">Who is telling this</div><div>${m?.narr || "—"}</div>${n.frames.length ? `<div style="font-size:14px;color:var(--muted);margin-top:4px">Inside: ${n.frames.join(" › ")}. The whole epic is told by Ugraśravas to the sages of the Naimiṣa forest, retelling Vaiśampāyana’s recital to King Janamejaya.</div>` : ""}</div>
   <div class="row"><div class="lab">Two clocks</div><div>Happens at story time ${n.t}; told at ${tellingLabel(n.tn)} (moment ${story.telling.indexOf(n) + 1} of ${story.telling.length} in telling order).</div>${m?.narrNote ? `<div style="font-size:14px;color:var(--muted);margin-top:4px">${m.narrNote}</div>` : ""}</div>
   <div class="row"><div class="lab">Place</div><div>${placePath(n.place).map(id => story.places[id].n.split(",")[0]).join(" › ")}<span class="cert">${cert}</span></div><div style="font-size:14px;color:var(--muted);margin-top:4px">${story.places[n.place].note} <span class="unv">unverified</span></div></div>
   <div class="row"><div class="lab">Other tellings</div><div style="font-size:15px;color:var(--muted)">Comparison drawer (Tamil, Telugu, Pandavani, Rajasthani, Wayang) arrives in Sprint 7.</div></div>`;
  $("#drawerClose").onclick = () => closeOverlay($("#drawer"));
  openOverlay($("#drawer"), "#drawerClose");
}

/* ---------- note modal and toast ---------- */
let modalCb: ((note: string) => void) | null = null;
export function ask(title: string, sub: string, cb: (note: string) => void, ok = "Continue"): void {
  $("#mTitle").textContent = title; $("#mSub").textContent = sub; $<HTMLTextAreaElement>("#mText").value = ""; $("#mOk").textContent = ok;
  modalCb = cb; openOverlay($("#modal"), "#mText");
}
export function closeModal(save: boolean): void {
  closeOverlay($("#modal"));
  modalCb?.(save ? $<HTMLTextAreaElement>("#mText").value.trim() : "");
}

let toastTimer = 0;
export function toast(t: string): void {
  const x = $("#toast"); x.textContent = t; x.classList.add("on");
  clearTimeout(toastTimer); toastTimer = window.setTimeout(() => x.classList.remove("on"), 2200);
}
