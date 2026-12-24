import { xpNeeded, pointsFree, type HeroSave } from "../core/hero";
import { nameOf, type Item } from "../core/items";
import { barAt, betterFinds, gainOfAll, wearBetter, xpRun, type Standing } from "../core/rewards";
import { heroOf, type Profile } from "../core/profile";
import { RARITIES } from "../content/items";
import { itemUrl } from "../render/armor";
import { play } from "../platform/sound";
import { $, esc } from "./dom";

/** Something found on this map, also when it was made to scrap at once. */
export interface Find { uid: number; url: string; name: string; rarity: number; level: number }
export const findOf = (i: Item): Find => ({ uid: i.uid, url: itemUrl(i), name: nameOf(i), rarity: i.rarity, level: i.level });
const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

/** The bar with the XP of this map. */
export function xpView(was: Standing, h: HeroSave): string {
  const run = xpRun(was, h), end = run.steps.at(-1)!, free = pointsFree(h);
  return `<div class="gain" style="--d:.25s"><b class="lvl" id="gainLevel">${h.level}</b><div><p><span>${run.top ? "Highest level" : `Level <q id="gainText">${h.level}</q>`}</span><b id="gainXp">${run.gained ? `+${run.gained.toLocaleString("en")} XP` : ""}</b></p><i class="bar xp"><u id="gainBar" style="width:${end.to * 100}%"></u></i><small style="--d:${1.05 + 0.4 * run.ups}s">${run.top ? "" : `${Math.max(0, xpNeeded(h.level) - h.xp).toLocaleString("en")} XP to level ${h.level + 1}`}</small></div></div>${run.ups ? `<p class="note upnote" style="--d:${1.2 + 0.4 * run.ups}s">Level up!${free ? ` ${free} skill ${free === 1 ? "point" : "points"} to use` : ""}</p>` : ""}`;
}
/** The finds of this map, the rarest first. A green arrow marks what is better than what you wear. */
export function findsView(finds: Find[], better: Set<number>, start: number): string {
  // they come one after the other, and the rarest one last
  return finds.length ? `<ul class="finds">${finds.map((l, n) => `<li class="cell r${l.rarity}" data-find="${l.uid}" style="--c:${RARITIES[l.rarity]!.color};--d:${(start + (finds.length - 1 - n) * 0.14).toFixed(2)}s" title="${esc(l.name)}"><img src="${l.url}" alt="${esc(l.name)}"><b class="lv">${l.level}</b>${better.has(l.uid) ? '<u aria-label="better than yours">▲</u>' : ""}</li>`).join("")}</ul>` : "";
}
function offerView(p: Profile, finds: Find[]): string {
  const list = betterFinds(p, finds.map(f => f.uid)), x = list[0]; if (!x) return "";
  return `<img src="${itemUrl(x.item)}" alt=""><span><b>${list.length > 1 ? `${list.length} better finds` : esc(nameOf(x.item))}</b><em>▲ ${gainOfAll(p, list.map(l => l.item)).toLocaleString("en")} more power</em></span><button data-wear>${list.length > 1 ? "Wear all" : "Wear"}</button>`;
}
/** Fills the offer below the finds. Old equipment goes into the bag, so nothing is lost with one tap. */
export function wireOffer(box: HTMLElement, p: Profile, finds: Find[], worn: () => void) {
  const offer = offerView(p, finds), b = (box.hidden = !offer, box.innerHTML = offer, box.querySelector<HTMLButtonElement>("[data-wear]")); if (!b) return;
  b.onclick = () => { const n = wearBetter(p, finds.map(f => f.uid)); if (!n) { play("no"); return; } play("wear"); worn(); box.style.minHeight = `${box.offsetHeight}px`; box.innerHTML = `<span role="status"><b>You wear ${n === 1 ? "it" : "them"} now</b><em>What you wore before is in your bag.</em></span>`; box.closest(".end")?.querySelectorAll(".finds u").forEach(u => u.remove()); };
}
/** Plays the end of a map: title, XP, finds. A tap anywhere shows everything at once, and the buttons work from the start. */
export function playEnd(box: HTMLElement, was: Standing, p: Profile, finds: Find[], start: number) {
  const run = xpRun(was, heroOf(p)); if (calm()) return;
  const text = box.querySelector("#gainText"), level = $("#gainLevel", box), xp = $("#gainXp", box), bar = $("#gainBar", box), total = 0.8 + 0.4 * run.ups, timers: number[] = []; let done = false, shown = run.steps[0]!.level, began = 0;
  const draw = (part: number) => { const at = barAt(run.steps, part); bar.style.width = `${at.fill * 100}%`; level.textContent = String(at.level); if (text) text.textContent = String(at.level); if (run.gained) xp.textContent = `+${Math.round(run.gained * part).toLocaleString("en")} XP`; if (at.level > shown) { shown = at.level; if (!done) { play("level"); level.classList.remove("risen"); void level.offsetWidth; level.classList.add("risen"); } } };
  const finish = () => { if (done) return; done = true; timers.forEach(clearTimeout); box.classList.remove("seq"); draw(1); };
  const tick = (now: number) => { if (done || !box.isConnected) return; began ||= now; const part = (now - began) / 1000 / total - 0.25 / total; draw(Math.max(0, Math.min(1, part))); if (part < 1) requestAnimationFrame(tick); };
  box.classList.add("seq"); draw(0); requestAnimationFrame(tick);
  finds.forEach((f, n) => timers.push(window.setTimeout(() => { if (box.isConnected) play(f.rarity === 4 ? "legend" : f.rarity === 3 ? "epic" : f.rarity === 2 ? "rare" : "pick"); }, (start + (finds.length - 1 - n) * 0.14) * 1000)));
  timers.push(window.setTimeout(finish, (Math.max(start + finds.length * 0.14, total + 0.25) + 0.9) * 1000)); box.addEventListener("pointerdown", finish); box.addEventListener("keydown", finish);
}
