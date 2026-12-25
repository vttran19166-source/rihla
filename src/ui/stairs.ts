import { ACTS, GOAL_TEXT } from "../content/acts";
import { boonById, DEEP, floorArabic, floorStage, floorTwists, type BoonId } from "../content/deep";
import { BOSSES } from "../content/foes";
import { TWISTS } from "../content/twists";
import { play } from "../platform/sound";
import { faceOf } from "../render/art";
import { $ } from "./dom";
import { emblem } from "./icons";

/** One way down into the endless dungeon, over all its floors. */
export interface Dive { /** Where it began. */ start: number; /** The deepest floor before. */ best: number; time: number; raiders: number; gold: number; found: number }
/** What happened on the stairs of one floor. */
export interface Stairs { offers: BoonId[]; pick: BoonId | null; /** The word for the last one was right. */ word: boolean }

/** What the next floor is about, and what is hard about it. */
export function floorAhead(floor: number): string {
  const s = floorStage(floor), more = floorTwists(floor).map(id => TWISTS.find(t => t.id === id)!.name), boss = s.goal === "boss" ? ACTS[s.act]!.boss : "";
  return `<div class="ahead">${boss ? faceOf(boss, 46) : ""}<p><b>Floor ${floor} · level ${floor}</b><span>${boss ? `${BOSSES[boss]!.name} waits there` : GOAL_TEXT[s.goal]}</span>${more.map(m => `<em>${m}</em>`).join("")}</p></div>`;
}
/** What the hero carries from the stairs above. The same thing twice is shown once with a number. */
function carried(have: readonly BoonId[]): string {
  if (!have.length) return ""; const kinds = [...new Set(have)];
  return `<div class="carried"><span>You carry</span>${kinds.map(id => { const b = boonById(id)!, n = have.filter(x => x === id).length; return `<i title="${b.name}: ${b.info}" role="img" aria-label="${b.name}${n > 1 ? ` ${n} times` : ""}">${emblem(b.icon)}${n > 1 ? `<u>${n}</u>` : ""}</i>`; }).join("")}</div>${have.length >= DEEP.carry ? `<p class="small">You carry ${DEEP.carry}. A new one takes the place of the oldest.</p>` : ""}`;
}
export interface StairsWindow { floor: number; fresh: boolean; stairs: Stairs; have: readonly BoonId[]; /** With friends: who decides, empty for the player here. */ host: string; choose: (id: BoonId) => void; word: () => void; down: () => void; stop: () => void }
/** Between two floors: one thing to take along, what comes next, and down or back up. */
export function showStairs(root: HTMLElement, w: StairsWindow) {
  const { stairs: s, floor } = w, last = floor >= DEEP.most;
  root.innerHTML = `<section class="modal end won stairs"><h2>Floor ${floor} done</h2><p class="floor"><bdi lang="ar">${floorArabic(floor)}</bdi>${w.fresh ? "<b>New record!</b>" : ""}</p>
    ${last ? "<p>There is no deeper floor.</p>" : `<h3>Take one thing along</h3><div class="boons">${s.offers.map((id, n) => { const b = boonById(id)!, shut = n === s.offers.length - 1 && !s.word; return `<button data-boon="${id}" aria-pressed="${s.pick === id}"><i aria-hidden="true">${emblem(b.icon)}</i><b>${b.name}</b><bdi lang="ar">${b.ar}</bdi><span>${b.info}</span><em>${shut ? "For one right word" : b.now ? "Works now" : "Lasts"}</em></button>`; }).join("")}</div>${carried(w.have)}${floorAhead(floor + 1)}`}
    <div class="offer" hidden></div><p class="note" id="waits" role="status" hidden></p>
    <div class="row">${last ? "" : w.host ? `<p class="small">${w.host} is the host and leads the way down.</p>` : `<button class="main" id="down" ${s.pick ? "" : "disabled"}>${s.pick ? "Go down" : "Choose one"}</button>`}<button id="stop">Stop here</button></div></section>`;
  root.querySelectorAll<HTMLElement>("[data-boon]").forEach((b, n) => (b.onclick = () => { if (n === s.offers.length - 1 && !s.word) { play("click"); w.word(); return; } play("pick"); w.choose(b.dataset.boon as BoonId); }));
  const down = root.querySelector<HTMLButtonElement>("#down"); if (down) down.onclick = () => { down.disabled = true; play("open"); w.down(); }; $("#stop", root).onclick = () => { play("click"); w.stop(); };
}
