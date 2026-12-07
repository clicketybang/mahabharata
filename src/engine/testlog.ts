/* TEST MODE (Sprint 6, D2) — an on-device session log for reading tests.
   Active ONLY when the address has ?test=1. It records the reader's own steps in this browser's storage and nothing
   else; nothing is sent anywhere. At the end the tester presses "Export log" and gets one JSON file to hand over.
   Outside test mode every call here returns at once and nothing is stored (Sprint 1, D6). */
import { store } from "./state";

const KEY = "m6.testlog";
export interface TestEvent { t: number; type: string; [k: string]: unknown }
interface Log { started: number; viewport: string; events: TestEvent[] }

export const testOn = (): boolean => { try { return new URLSearchParams(location.search).get("test") === "1"; } catch { return false; } };
let how = ""; // how the next page is reached (set by the click that causes it)
let pageAt = 0, pageId = "";

const load = (): Log => store.get<Log | null>(KEY, null) ?? { started: Date.now(), viewport: `${innerWidth}×${innerHeight}`, events: [] };
const save = (l: Log) => store.set(KEY, l);

/** record one step (no-op outside test mode) */
export function tlog(type: string, data: Record<string, unknown> = {}): void {
  if (!testOn()) return;
  const l = load(); l.events.push({ t: Date.now() - l.started, type, ...data }); save(l); count();
}
/** say how the next page will be reached: choice, memory/omen (a jump), tale, tale-next, tale-kala, return, maps, soul, link, home, bookmark, history (browser back/forward) */
export function markHow(h: string): void { how = h; }

/** called by go() for every page shown */
export function logPage(id: string): void {
  if (!testOn()) return;
  const now = Date.now();
  if (pageId) tlog("leave", { id: pageId, seconds: Math.round((now - pageAt) / 100) / 10 });
  tlog("page", { id, how: how || "direct" });
  how = ""; pageId = id; pageAt = now;
}

/* "lost" signals, worked out at export time from the events */
function summarise(ev: TestEvent[]) {
  const pages = ev.filter(e => e.type === "page"), leaves = ev.filter(e => e.type === "leave");
  const bounce: string[] = [];
  for (let i = 2; i < pages.length; i++) {
    const a = pages[i - 2], b = pages[i - 1], c = pages[i];
    // a deliberate round trip (a ◎ tale, a memory, then Return) is not being lost
    if (a.id === c.id && b.id !== a.id && c.how !== "return" && c.t - a.t < 30000) bounce.push(`${a.id} → ${b.id} → ${a.id}`);
  }
  const maps = ev.filter(e => e.type === "maps");
  let mapBursts = 0;
  for (let i = 2; i < maps.length; i++) if (maps[i].t - maps[i - 2].t < 120000) { mapBursts++; i += 2; }
  const short = leaves.filter(e => (e.seconds as number) < 4 && e.id !== "home").map(e => e.id as string);
  const seen = new Map<string, number>(); pages.forEach(p => seen.set(p.id as string, (seen.get(p.id as string) ?? 0) + 1));
  return {
    pages: pages.length,
    distinctPages: seen.size,
    choices: ev.filter(e => e.type === "page" && e.how === "choice").length,
    talesOpened: ev.filter(e => e.type === "page" && (e.how === "tale" || e.how === "tale-kala")).length,
    returns: ev.filter(e => e.type === "page" && e.how === "return").length,
    browserBackForward: ev.filter(e => e.type === "page" && e.how === "history").length,
    mapsOpened: maps.length,
    lost: {
      backAndForth: bounce,
      mapsOpenedThreeTimesInTwoMinutes: mapBursts,
      pagesLeftWithinFourSeconds: short,
      pagesSeenThreeOrMoreTimes: [...seen].filter(([, n]) => n >= 3).map(([id, n]) => `${id} ×${n}`),
    },
    secondsPerPage: leaves.map(e => [e.id, e.seconds]),
  };
}

function count(): void { const n = document.getElementById("testCount"); if (n) n.textContent = `${load().events.length} steps`; }

function exportLog(): void {
  const l = load(), out = { note: "Mahābhārata reading test — on-device log. Nothing was sent anywhere; this file is the whole record.", started: new Date(l.started).toISOString(), exported: new Date().toISOString(), viewport: l.viewport, summary: summarise(l.events), events: l.events };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: "application/json" }));
  a.download = `mahabharata-test-${new Date(l.started).toISOString().slice(0, 16).replace(/[:T]/g, "-")}.json`;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** the small test-mode bar: steps recorded · Export log · Clear */
export function installTestMode(): void {
  if (!testOn()) return;
  if (!store.get<Log | null>(KEY, null)) save(load());
  const bar = document.createElement("div");
  bar.id = "testbar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Test mode");
  bar.innerHTML = `<b>Test mode</b><span id="testCount"></span><span class="tb-note">kept on this device only</span><button type="button" class="kbtn" id="testExport">Export log</button><button type="button" class="kbtn" id="testClear">Clear</button>`;
  document.body.append(bar); count();
  document.getElementById("testExport")!.onclick = () => { tlog("export"); exportLog(); };
  document.getElementById("testClear")!.onclick = () => { store.set(KEY, null); save(load()); pageId = ""; count(); };
  addEventListener("pagehide", () => { if (pageId) tlog("leave", { id: pageId, seconds: Math.round((Date.now() - pageAt) / 100) / 10, closing: true }); pageId = ""; });
}
