import { ACTS, STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { garbById, garbValue } from "../content/classarmor";
import { HEROES, type HeroId } from "../content/heroes";
import { BASES, POWERS, powersFor, RARITIES, SLOT_NAMES, SLOTS, uniquesFor, type PowerId, type Rarity, type Slot } from "../content/items";
import { STYLES } from "../content/styles";
import { EDGES, passiveValue, weaponById, WEAPONS } from "../content/weapons";
import type { FoeState, Game } from "../core/game";
import { powerOf } from "../core/hero";
import { baseOf, baseOfType, nameOf, styleOf } from "../core/items";
import { heroOf, readProfile, type Profile } from "../core/profile";
import { everything, forge, isFull, putOn, refill, setLevel, type Order } from "../core/testing";
import { recall, remember } from "../platform/device";
import { iconUrl, itemUrl } from "../render/armor";
import { rarityColor } from "../render/shapes";
import { $, esc, icon } from "./dom";
import { tabs } from "./parts";

/* The window of the private test version. The live game is built without this file: see VITE_TEST in app.ts. */

/** Its own place on the device, so it never meets the save of a real journey. */
const SAVE = "test-save", RULES = "test-rules";
export const saveTest = (p: Profile) => remember(SAVE, JSON.stringify(p));
export function loadTest(): Profile { try { const t = recall(SAVE); if (t) return readProfile(JSON.parse(t)); } catch { /* begin with everything */ } return everything(); }

/** What the window needs from the game around it. */
export interface Around {
  profile: () => Profile; game: () => Game | null; /** Nothing else is on the screen. */ free: () => boolean;
  open: () => void; close: () => void; /** Equipment or level changed. */ changed: () => void; enter: (stage: number | null) => void; /** Loads the page again with this save. */ restart: (p: Profile) => void;
}
type Rule = "stand" | "ready" | "tough";
const RULE_TEXT: [Rule, string, string][] = [["stand", "I cannot be knocked out", "You still lose health, down to the last point."], ["ready", "No waiting", "Skills, gadget, dodge and stamina are ready at once."], ["tough", "Raiders do not fall", "They take a thousand times more. Good for trying a weapon; the goal of the map cannot be reached meanwhile."]];
const TOUGH = 1000;
type Tab = "weapon" | "armor" | "hero" | "map" | "rules";

export class TestTools {
  private tab: Tab = "weapon"; private act = -1; private seen: Game | null = null; private tough = new WeakSet<FoeState>(); private sure = false; private note = "";
  private rules: Record<Rule, boolean> = { stand: false, ready: false, tough: false };
  private order: Order = { base: 0, rarity: 4, level: 1, style: 0 };
  constructor(private root: HTMLElement, private screen: HTMLElement, private around: Around) { try { Object.assign(this.rules, JSON.parse(recall(RULES) || "{}")); } catch { /* all off */ } }

  /** Before the game takes its steps. */
  before(g: Game) {
    const p = this.around.profile(), h = g.hero;
    if (this.seen !== g) { this.seen = g; if (isFull(p)) refill(p); this.guard(g); }
    const side = this.root.querySelector("#hud .side"); if (side && !side.querySelector("[data-test]")) { const b = document.createElement("button"); b.dataset.test = ""; b.textContent = "Test"; /* also in a fight, where the phone hides the other buttons */ b.style.cssText = "font-size:14px;padding:0;display:grid!important"; b.onclick = () => { if (this.around.free()) this.show(); }; side.append(b); }
    if (this.rules.ready && !h.dead) { h.waits.fill(0); h.toolWaits.fill(0); h.vigor = BALANCE.vigorMax; h.dodges = Math.max(h.dodges, 1); }
    for (const f of g.foes) if (this.tough.has(f) !== this.rules.tough) { const k = this.rules.tough ? TOUGH : 1 / TOUGH; f.max = Math.max(1, Math.round(f.max * k)); f.health = Math.max(1, Math.round(f.health * k)); if (this.rules.tough) this.tough.add(f); else this.tough.delete(f); }
  }
  /** A hit never takes the last point of health while the rule is on. */
  private guard(g: Game) { const hurt = g.hurtHero.bind(g); g.hurtHero = (n, from) => { if (!this.rules.stand || g.hero.dead) return hurt(n, from); g.hero.health = Math.max(2, g.hero.health); return hurt(Math.min(n, (g.hero.health - 1) / 1.1), from); }; }

  show() { this.note = ""; this.sure = false; this.take(this.tab === "armor" ? this.slot : "weapon"); this.act = STAGES[this.around.game()?.stage?.index ?? 0]?.index ?? 0; this.around.open(); this.paint(); }
  private close() { this.around.close(); }
  /** Starts from what is worn in this place. */
  private take(slot: Slot) { const h = heroOf(this.around.profile()), i = h.worn[slot], base = i?.base ?? BASES.findIndex(b => b.slot === slot); this.order = { base, rarity: i?.rarity ?? 4, level: h.level, style: i ? styleOf(i) : 0, power: i?.power, power2: i?.power2 }; }
  private get slot() { return BASES[this.order.base]!.slot; }
  /** Another kind of item: an ability it cannot have goes; a Legendary one is a named one to begin with unless it is class armor. */
  private pick(base: number) { const o = this.order, b = BASES[base]!, named = b.garb ? [] : uniquesFor(b.slot, b.type); o.base = base; if (b.garb) o.style = garbById(b.garb).style; if (o.rarity === 4 && named.length) o.power = named[0]; else if (o.power && (POWERS[o.power].unique || !powersFor(this.slot).includes(o.power))) delete o.power; delete o.power2; }

  private paint() {
    const scroll = this.screen.querySelector(".body")?.scrollTop ?? 0, body = { weapon: () => this.item(), armor: () => this.item(), hero: () => this.hero(), map: () => this.map(), rules: () => this.ruleList() }[this.tab]();
    this.screen.innerHTML = `<style>.testing .tiles{grid-template-columns:repeat(auto-fill,minmax(88px,1fr))}.testing .pickers{display:grid;gap:8px;margin:12px 0}.testing .pickers label{display:grid;gap:3px;font-size:14px}.testing select{width:100%;min-width:0}.testing h3{margin-top:12px}.testing .tabs{flex-wrap:wrap}.testing .made{display:flex;gap:12px;align-items:center;padding:10px 12px;border-radius:16px;background:#fff1cc}.testing .made img{width:64px;height:64px;object-fit:contain}.testing .made p,.testing .switch small{font-size:14px;line-height:1.35}.testing .switch small{display:block;font-weight:700}.testing .foot{padding:10px 14px;background:var(--deep)}.testing .foot button{width:100%;min-height:48px}</style>
      <section class="panel testing" role="dialog" aria-label="Test"><header><h2>Test</h2><button class="x" data-close aria-label="Close">${icon("close")}</button></header><div class="body">${tabs("data-tab", [["weapon", "Weapons"], ["armor", "Armor"], ["hero", "Hero"], ["map", "Maps"], ["rules", "Rules"]], this.tab)}${this.note ? `<p class="note" role="status">${this.note}</p>` : ""}${body}</div>${this.tab === "weapon" || this.tab === "armor" ? '<div class="foot"><button class="main" data-put>Put it on</button></div>' : ""}</section>`;
    $(".body", this.screen).scrollTop = scroll; this.wire();
  }
  private select(id: string, label: string, list: [string, string][], now: string) { return `<label>${label}<select id="${id}">${list.map(([v, t]) => `<option value="${v}" ${v === now ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`; }
  private classes(now: HeroId) { return `<div class="tabs even">${HEROES.map(h => `<button data-class="${h.id}" ${h.id === now ? 'aria-current="true"' : ""}>${h.name}</button>`).join("")}</div>`; }

  private item(): string {
    const o = this.order, weapon = this.tab === "weapon", base = BASES[o.base]!, hero = base.hero ?? this.around.profile().hero ?? "wanderer", w = base.type && weaponById(base.type), g = base.garb && garbById(base.garb);
    const bases = weapon ? WEAPONS.filter(x => x.hero === hero).map(x => baseOfType(x.id)) : BASES.flatMap((b, i) => (b.slot !== "weapon" && (!b.hero || b.hero === hero) ? [i] : [])), label = (i: number) => (weapon ? weaponById(BASES[i]!.type!).name : BASES[i]!.garb ? garbById(BASES[i]!.garb!).name : SLOT_NAMES[BASES[i]!.slot]);
    const named = base.garb ? [] : uniquesFor(this.slot, base.type), free = powersFor(this.slot), made = { ...forge(o), uid: 1 }, info = [o.power, o.power2].filter(x => !!x).map(x => `<p><b>${esc(POWERS[x!].name)}.</b> ${POWERS[x!].info}</p>`).join("");
    const powers: [string, string][] = [["", "None"], ...(o.rarity === 4 ? named.map((n): [string, string] => [n, `${POWERS[n].name} (only this one)`]) : []), ...free.map((n): [string, string] => [n, POWERS[n].name])];
    return `${this.classes(hero)}<div class="tiles">${bases.map(i => `<button class="tile" data-base="${i}" ${i === o.base ? 'aria-current="true"' : ""}><img src="${iconUrl(i, { style: BASES[i]!.garb ? garbById(BASES[i]!.garb!).style : o.style ?? 0, rarity: o.rarity, dye: null })}" alt=""><span>${label(i)}</span></button>`).join("")}</div>
      <div class="pickers">${this.select("trare", "Rarity", RARITIES.map((r, i): [string, string] => [String(i), r.name]), String(o.rarity))}${this.select("tpower", "Ability", powers, o.power ?? "")}${o.rarity === 4 ? this.select("tpower2", "Second ability, as from merging", [["", "None"], ...free.filter(n => n !== o.power).map((n): [string, string] => [n, POWERS[n].name])], o.power2 ?? "") : ""}${o.power && POWERS[o.power].unique ? "" : this.select("tstyle", weapon ? "Metal, for the last attack of a row" : "Style", STYLES.map((s, i): [string, string] => [String(i), weapon ? `${EDGES[i]!.name}: ${s.name}` : s.name]), String(o.style ?? 0))}</div>
      <div class="made" style="--c:${rarityColor(o.rarity)}"><img src="${itemUrl(made)}" alt=""><div><p><b>${esc(nameOf(made))}</b> · level ${o.level}</p>${w ? `<p>${w.moves}.</p><p><b>${w.passive}.</b> ${w.text(passiveValue(w, o.rarity))}.</p>` : g ? `<p><b>${g.passive}.</b> ${g.text(garbValue(g, o.rarity))}.</p>` : ""}${info}</div></div>`;
  }
  private hero(): string {
    const p = this.around.profile(), h = heroOf(p);
    return `<h3>Class</h3>${this.classes(h.id)}<h3>Level ${h.level} <small>${powerOf(h).toLocaleString("en")} power</small></h3><p>Your equipment is made again for the new level, and all points are spent.</p><div class="tabs even">${[1, 5, 10, 20, 30, 40, 50].map(n => `<button data-level="${n}" ${n === h.level ? 'aria-current="true"' : ""}>${n}</button>`).join("")}</div><div class="row"><button data-level="${h.level - 1}" ${h.level <= 1 ? "disabled" : ""}>One lower</button><button data-level="${h.level + 1}" ${h.level >= BALANCE.levelMax ? "disabled" : ""}>One higher</button></div>
      <h3>This test save</h3><p>Gold, scrap, herbs, potions and arrows are filled up on every map. To play from the very beginning, use "Start over" in the menu.</p><div class="row"><button data-all>${this.sure ? "Tap again: everything here is replaced" : "Give me everything again"}</button></div>`;
  }
  private map(): string {
    const p = this.around.profile(), g = this.around.game(), s = STAGES[this.act]!, far = g?.stage ? g.foes.filter(f => !f.gone && !f.boss).length : 0, boss = g?.foes.some(f => f.boss && !f.gone);
    return `<div class="pickers"><label>Map<select id="tmap">${ACTS.map((a, n) => `<optgroup label="${esc(a.name)}">${STAGES.filter(x => x.act === n).map(x => `<option value="${x.index}" ${x.index === s.index ? "selected" : ""}>${x.level}. ${esc(x.name)}${x.goal === "boss" ? " (leader)" : ""}</option>`).join("")}</optgroup>`).join("")}</select></label>${this.select("ttier", "Difficulty", [["0", "Story"], ["1", "Hard"], ["2", "Master"]], String(p.tier))}</div>
      <div class="row wide"><button class="main" data-go>Go there</button></div>${g?.stage ? `<h3>On this map</h3><div class="row wide"><button data-near ${far ? "" : "disabled"}>Take me to raiders</button><button data-boss ${boss ? "" : "disabled"}>Take me to the leader</button><button data-camp>Back to camp</button></div>` : ""}`;
  }
  private ruleList() { return `<div class="stack">${RULE_TEXT.map(([id, name, text]) => `<button class="switch" data-rule="${id}" role="switch" aria-checked="${this.rules[id]}"><span>${name}<small>${text}</small></span><i></i></button>`).join("")}</div>`; }

  private on(sel: string, run: (e: HTMLElement) => void) { this.screen.querySelectorAll<HTMLElement>(sel).forEach(e => (e.onclick = () => { run(e); })); }
  private change(sel: string, run: (v: string) => void) { const e = this.screen.querySelector<HTMLSelectElement>(sel); if (e) e.onchange = () => { run(e.value); this.paint(); }; }
  /** Another class cannot join in the middle of a map: the map begins again. */
  private swap(other: boolean, text: string) { this.around.changed(); if (other) { const at = this.around.game()?.stage?.index ?? null; this.close(); this.around.enter(at); return; } this.note = text; this.paint(); }
  private wire() {
    const p = this.around.profile(), o = this.order;
    this.on("[data-close]", () => this.close());
    this.on("[data-tab]", b => { this.tab = b.dataset.tab as Tab; this.note = ""; this.sure = false; if (this.tab === "weapon") this.take("weapon"); if (this.tab === "armor") this.take(SLOTS[0]!); this.paint(); });
    this.on("[data-class]", b => { const id = b.dataset.class as HeroId; if (this.tab === "weapon") { this.pick(BASES.findIndex(x => x.hero === id && x.slot === "weapon")); this.paint(); } else if (id !== p.hero) { p.hero = id; this.swap(true, ""); } });
    this.on("[data-base]", b => { this.pick(Number(b.dataset.base)); this.paint(); });
    this.on("[data-put]", () => { const i = forge({ ...o, level: heroOf(BASES[o.base]!.hero ? { ...p, hero: BASES[o.base]!.hero! } : p).level }), other = putOn(p, i); this.swap(other, `${esc(nameOf(i))} is on. ${baseOf(i).slot === "weapon" ? `Close this window to try it${this.around.game()?.stage ? "" : ", or choose a map under Maps"}.` : ""}`); });
    this.on("[data-level]", b => { setLevel(heroOf(p), Number(b.dataset.level)); this.swap(false, `You are level ${heroOf(p).level} now.`); });
    this.on("[data-all]", () => { if (!this.sure) { this.sure = true; this.paint(); return; } this.around.restart(everything(p.hero ?? "wanderer")); });
    this.on("[data-rule]", b => { const id = b.dataset.rule as Rule; this.rules[id] = !this.rules[id]; remember(RULES, JSON.stringify(this.rules)); this.paint(); });
    this.on("[data-go]", () => { this.close(); this.around.enter(this.act); }); this.on("[data-camp]", () => { this.close(); this.around.enter(null); });
    this.on("[data-near]", () => this.goTo(f => !f.boss)); this.on("[data-boss]", () => this.goTo(f => !!f.boss));
    this.change("#trare", v => { o.rarity = Number(v) as Rarity; if (o.rarity === 4 && !BASES[o.base]!.garb) o.power ??= uniquesFor(this.slot, BASES[o.base]!.type)[0]; else { delete o.power2; if (o.power && POWERS[o.power].unique) delete o.power; } });
    this.change("#tpower", v => { o.power = (v || undefined) as PowerId | undefined; if (o.power2 === o.power) delete o.power2; }); this.change("#tpower2", v => { o.power2 = (v || undefined) as PowerId | undefined; }); this.change("#tstyle", v => { o.style = Number(v); });
    this.change("#tmap", v => { this.act = Number(v); }); this.change("#ttier", v => { p.tier = Number(v); });
  }
  /** Puts the hero next to the closest one of them. */
  private goTo(which: (f: FoeState) => boolean) { const g = this.around.game(); if (!g?.stage) return; const h = g.hero, f = g.foes.filter(f => !f.gone && which(f)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; this.close(); if (!f) return; h.x = f.x; h.y = f.y; h.safe = Math.max(h.safe, 1.5); g.order = null; }
}
