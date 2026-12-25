import { lang, LANGUAGES, T } from "../lang";
import { clock } from "../core/daily";
import { callText, NOT, type WareId } from "../content/wayfarers";
import { wareUrl } from "../render/shapes";
import { CALL } from "../content/calls";
import { GADGET } from "../content/gadgets";
import { ARROWS } from "../content/arrows";
import { usesArrows } from "../core/arrows";
import { SUPPLIES } from "../content/supplies";
import { GOAL_ARABIC } from "../content/acts";
import { BALANCE } from "../content/balance";
import type { Game } from "../core/game";
import { pointsFree, xpNeeded } from "../core/hero";
import { dressed } from "../core/look";
import { baseFor } from "../core/items";
import { iconUrl, itemUrl } from "../render/armor";
import { heroView } from "../render/rig";
import { drawMap, fit, look, PLACES, SIGNS, type Sign } from "../render/atlas";
import { sx, sy } from "../render/iso";
import { faceOf } from "../render/art";
import { Scene } from "../render/scene";
import { paintMates } from "./party";
import { ailsOf } from "../content/ails";
import { markUrl } from "../render/marks";
import type { ActionId } from "../core/keys";
import type { Controls } from "./input";
import { Notices, readTime } from "../core/notices";
import { play } from "../platform/sound";
import { pronounce } from "../core/script";
import { canSpeak, isTouch, speak } from "../platform/device";
import { $, icon } from "./dom";
import { LureBox } from "./lure";
import { emblem, SUPPLY_ART } from "./icons";

/** Something that was said on this map. hide: the English only on request. */
export interface Told { who: string; art: string; lines: [ar: string, en: string][]; hide?: boolean; note?: string; /** Words to call to the friends, by their numbers. */ calls?: number[]; /** The last words that friends called. */ heard?: string[]; /** What someone carries for him. */ held?: WareId }
interface Offer { html: string; color: string; gain: number; still: () => boolean; take: () => void }
/** Everything on top of the world while playing. */
export class Hud {
  private seen!: Uint8Array; private game!: Game; private mini!: HTMLCanvasElement; private shown = ""; private miniWait = 0; private team = ""; onOpen: (panel: "bag" | "skills" | "menu" | "units" | "party" | "area") => void = () => {}; onUse = () => {}; onCall = () => {}; onChoice = (_ar: string) => {}; onWait = () => {}; onWords = () => {}; onAgree = () => {}; /** There is a server to play together. */ canParty = false; /** How many others are online. */ online = 0; private roadLeft = 0; private roadText = "";
  /** The party is about to leave. left: seconds, or -1 without a countdown; mine: this player still has to answer; host: this player can stop it; wish: a friend suggested it, and the host decides. */
  road(text: string, left = -1, mine = false, host = false, wish = false) { this.roadText = text; this.roadLeft = left; const box = $("#road", this.root), stop = $("[data-wait]", box); box.hidden = !text; box.querySelector("span")!.textContent = text; $("[data-words]", box).hidden = !mine; $("[data-agree]", box).hidden = !wish; stop.hidden = !host; stop.textContent = wish ? "No" : "Stop"; }
  /** The connection to the party is broken, or "" when it is back. */
  trouble(text: string) { const e = $("#trouble", this.root); e.hidden = !text; e.textContent = text; }
  constructor(private root: HTMLElement, private controls: Controls) {}
  /** again: the same journey in a new copy. What was seen of the map stays. */
  show(game: Game, again = false) {
    if (!again && game !== this.game) this.seen = new Uint8Array(game.map.tiles.length); this.game = game; this.actLeft = this.covered = this.coverWait = 0; this.notices.clear(); this.offered = null; this.waiting = []; this.fighting = this.goalAge = 0; this.goalWas = ""; this.unpack(0); this.root.classList.remove("fight", "speaking"); this.tools = game.save.tools.join(); this.shown = ""; const k = game.kind, key = (id: ActionId) => `<kbd>${this.controls.name(id)}</kbd>`;
    this.root.innerHTML = `
      <div class="top"><button class="face" data-open="menu" aria-label="Menu">${heroView(dressed(game.save), 50, 50, "face")}</button><div class="who"><span id="lv"></span><i class="bar xp"><u id="xp"></u></i></div>
        <div class="goal" id="aim"><span id="goal"></span><i class="bar" id="goalBar" hidden><u></u></i><i id="goalAr" lang="ar" dir="rtl"></i>${game.stage?.daily ? '<b id="clock" aria-label="Your time"></b>' : ""}</div><button id="mini" data-open="area" aria-label="Open the map"><canvas width="300" height="220"></canvas>${icon("larger")}${key("area")}</button></div>
      <div class="boss" id="boss" hidden><b id="bossName"></b><i class="bar"><u></u></i><em id="might" hidden></em></div><div id="lure" hidden></div>
      <div class="banner" id="banner" hidden></div><div id="word" role="status"></div><div id="told" class="told" hidden></div><div class="toasts" id="toasts" role="status"></div><button id="offer" class="offer" hidden></button>
      <div class="stick rest" id="stick"><i></i></div>
      <button class="use" id="use" hidden></button>
      <div class="ills" id="ills" role="status"></div>
      <div class="peril" id="danger" hidden><b lang="ar">خَطَر</b><span>Danger</span></div>
      <div class="globe life"><div class="fill"><i id="life"></i><i id="shell"></i></div><b id="lifeN"></b></div>
      <div class="side"><button class="pack" data-pack aria-label="Bag, skills and companions">${emblem("bag")}<em id="packN" hidden></em></button><button data-open="bag" aria-label="Bag">${emblem("bag")}${key("bag")}<em id="bagN" hidden></em></button><button data-open="skills" aria-label="Skills">${emblem("skills")}${key("skills")}<em id="ptN" hidden></em></button><button data-open="units" aria-label="Companions">${emblem("units")}${key("units")}<em id="unitN" hidden></em></button>${this.canParty ? `<button data-open="party" aria-label="Play together">${emblem("party")}${key("party")}<em id="onlineN" class="calm" hidden></em></button>` : ""}</div><div class="team" id="team"></div><div class="mates" id="mates"></div><div class="road" id="road" hidden><span></span><button class="main" data-words hidden>Answer</button><button class="main" data-agree hidden>Go</button><button data-wait hidden>Stop</button></div><div class="trouble" id="trouble" role="status" hidden></div>
      ${game.stage ? `<div class="pad"><div class="wing"><button class="attack" data-hold="attack" aria-label="${game.basic.name}"><img id="arm" alt=""></button>
        ${k.skills.map((s, i) => `<button class="skill s${i}" data-hold="skill${i}" data-i="${i}" aria-label="${s.name}">${emblem(s.id)}<i></i>${key(`skill${i}` as ActionId)}<span></span></button>`).join("")}
        <i class="thin"><u id="vigor2"></u></i></div><div class="mid" id="lv2"></div><div class="wing aft"><button class="dodge" data-tap="dodge" aria-label="Dodge">${emblem("dodge")}${key("dodge")}<em id="dodges"></em></button><button class="potion" data-tap="potion" aria-label="Potion">${emblem("potion")}${key("potion")}<em id="potions"></em></button>${SUPPLIES.slice(1).map((s, i) => `<button class="sup u${i + 1}" data-supply="${i + 1}" style="--c:${s.color}" aria-label="${s.name}">${emblem(SUPPLY_ART[s.id])}<i></i>${key(`supply${i}` as ActionId)}<em></em></button>`).join("")}${game.save.tools.map((id, i) => `<button class="tool t${i}" data-tool="${i}" style="--c:${GADGET[id].color}" aria-label="${GADGET[id].name}">${emblem(id)}<i></i>${key("tool")}<span></span></button>`).join("")}${usesArrows(k.id) ? `<button class="quiver" data-arrows hidden><i></i>${key("arrows")}<em></em></button>` : ""}<i class="thin xp2"><u id="xp2"></u></i></div></div>` : ""}
      <div class="globe vigor"><i id="vigor"></i><b id="vigorN"></b></div>`;
    if (!again && game !== this.toldFor) { this.toldFor = game; this.told = []; } this.paintTold(); this.lure = new LureBox($("#lure", this.root), game); this.dress(); this.team = ""; this.low = false; this.root.classList.remove("low");
    this.mini = $<HTMLCanvasElement>("#mini canvas", this.root);
    this.root.querySelectorAll<HTMLElement>("[data-open]").forEach(b => (b.onclick = () => this.onOpen(b.dataset.open as "bag"))); $("[data-pack]", this.root).onclick = () => this.unpack(5); $("#use", this.root).onclick = () => this.onUse(); $("[data-wait]", this.root).onclick = () => this.onWait(); $("[data-agree]", this.root).onclick = () => this.onAgree(); $("[data-words]", this.root).onclick = () => this.onWords(); this.road("");
    this.root.querySelectorAll<HTMLElement>("[data-hold]").forEach(b => { const id = b.dataset.hold!; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); this.controls.held.add(id); if (b.dataset.i) this.controls.press("skill", Number(b.dataset.i)); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => this.controls.held.delete(id); });
    const pad = this.root.querySelector<HTMLElement>(".pad"); if (pad) this.wirePad(pad);
    this.root.querySelectorAll<HTMLElement>("[data-supply]").forEach(b => (b.onpointerdown = () => this.controls.press("supply", Number(b.dataset.supply))));
    this.root.querySelectorAll<HTMLElement>("[data-tool]").forEach(b => (b.onpointerdown = () => this.controls.press("tool", Number(b.dataset.tool))));
    this.controls.nextArrows = () => this.nextArrows(); this.arrows = ""; const q = this.root.querySelector<HTMLElement>("[data-arrows]"); if (q) q.onpointerdown = () => this.controls.press("load", this.nextArrows());
    this.root.querySelectorAll<HTMLElement>("[data-tap]").forEach(b => (b.onpointerdown = () => this.controls.press(b.dataset.tap as "dodge")));
  }
  /** Which kind is loaded, as a number for Input.load: 0 for plain ones, also when the quiver is empty. */
  private get loaded() { const g = this.game, i = ARROWS.findIndex(a => a.id === g.profile.nock); return i >= 0 && g.hero.quiver[i]! > 0 ? i + 1 : 0; }
  /** The kind after the loaded one that is still at hand; after the last one plain arrows again. */
  private nextArrows() { const q = this.game.hero.quiver; if (!q.some(n => n)) return -1; for (let i = this.loaded; i < q.length; i++) if (q[i]! > 0) return i + 1; return 0; }
  /** The leader who asks in Arabic. */ lure!: LureBox;
  private arrows = "";
  private paintArrows() {
    const b = this.root.querySelector<HTMLElement>("[data-arrows]"); if (!b) return; const q = this.game.hero.quiver, at = this.loaded, key = `${at} ${q.join()}`; if (key === this.arrows) return; this.arrows = key;
    const a = ARROWS[at - 1]; b.hidden = !q.some(n => n); b.style.setProperty("--c", a?.color ?? "#8a7a66"); b.querySelector("i")!.innerHTML = emblem(a ? `arrow${a.id}` : "arrowplain"); b.querySelector("em")!.textContent = a ? String(q[at - 1]) : "∞"; b.setAttribute("aria-label", `Arrows: ${a ? `${a.name}, ${q[at - 1]} left` : T("plain")}. Change`);
  }
  /** A thumb does not look where it lands: a touch just beside a button counts for the nearest one, and the thumb that attacks can slide onto the dodge. */
  private wirePad(pad: HTMLElement) {
    const NEAR = 20, off = (b: HTMLElement, e: PointerEvent) => { const r = b.getBoundingClientRect(); return r.width ? Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) - r.width / 2 : Infinity; };
    pad.onpointerdown = e => {
      if (e.target !== pad || e.pointerType === "mouse") return;
      const b = [...pad.querySelectorAll<HTMLElement>("button")].map(b => ({ b, d: off(b, e) })).sort((x, y) => x.d - y.d)[0]; if (b && b.d < NEAR) { e.stopPropagation(); b.b.onpointerdown?.(e); }
    };
    const attack = $(".attack", pad), dodge = $(".dodge", pad); let on = false;
    attack.onpointermove = e => { if (e.pointerType === "mouse" || !this.controls.held.has("attack")) return; const now = off(dodge, e) < 0; if (now && !on) this.controls.press("dodge"); on = now; };
  }
  /** One button for each companion: its face, health, and when the ability is ready. */
  private paintTeam() {
    const g = this.game, box = $("#team", this.root), own = g.allies.filter(a => !a.guest), key = own.map(a => `${a.kind.id}${a.star}`).join();
    if (key !== this.team) { this.team = key; box.innerHTML = g.stage ? own.map((a, i) => `<button data-unit="${i}" aria-label="${a.kind.name}${a.star > 1 ? `: ${a.kind.abilityName}` : ""}">${faceOf(a.kind.art, 42)}<i class="cool"></i><u></u><span></span><kbd>${this.controls.name(`unit${i}` as ActionId)}</kbd><em>${a.star}★</em></button>`).join("") + (own.length ? `<div class="callbox"><button data-call aria-label="Call your companions: say ${CALL.ar}">${icon("mic")}<i class="cool"></i><span></span><kbd>${this.controls.name("call")}</kbd></button><div class="says" hidden></div></div>` : "") : ""; box.querySelectorAll<HTMLElement>("[data-unit]").forEach(b => (b.onpointerdown = () => this.controls.press("unit", Number(b.dataset.unit)))); const c = box.querySelector<HTMLElement>("[data-call]"); if (c) c.onclick = () => this.onCall(); }
    const c = box.querySelector<HTMLElement>("[data-call]"), left = g.me.callWait; if (c) { (c.querySelector(".cool") as HTMLElement).style.transform = `scaleY(${Math.min(1, left / CALL.wait)})`; const t = left > 0.05 ? String(Math.ceil(left)) : "", s = c.querySelector("span")!; if (s.textContent !== t) s.textContent = t; c.classList.toggle("ready", !t); }
    box.querySelectorAll<HTMLElement>("[data-unit]").forEach((b, i) => { const a = own[i]!, wait = a.down > 0 ? a.down : a.star > 1 ? a.wait : 0; (b.querySelector(".cool") as HTMLElement).style.transform = `scaleY(${a.down > 0 ? 1 : a.star > 1 ? Math.min(1, a.wait / a.kind.cooldown) : 0})`; (b.querySelector("u") as HTMLElement).style.width = `${(100 * a.health) / a.max}%`; const t = wait > 0.05 ? String(Math.ceil(wait)) : "", s = b.querySelector("span")!; if (s.textContent !== t) s.textContent = t; b.classList.toggle("ready", a.star > 1 && wait <= 0); });
  }
  /** What is next to the call button: that the game listens, or words to choose from. */
  says(html: string, listening = false) {
    const s = this.root.querySelector<HTMLElement>(".says"); if (!s) return; s.hidden = !html; s.innerHTML = html; this.root.querySelector("[data-call]")?.classList.toggle("listening", listening);
    s.querySelectorAll<HTMLElement>("[data-choice]").forEach(b => (b.onclick = () => this.onChoice(b.dataset.choice!)));
  }
  get choosing() { return !!this.root.querySelector("[data-choice]"); }
  /** The picture at the top shows the helmet that is worn. */
  dress() { const c = this.root.querySelector<HTMLElement>(".face canvas"); if (c) c.dataset.look = JSON.stringify(dressed(this.game.save)); const arm = this.root.querySelector<HTMLImageElement>("#arm"), w = this.game.save.worn.weapon; if (arm) arm.src = w ? itemUrl(w) : iconUrl(baseFor(this.game.save.id, "weapon"), { style: 0, rarity: 0, dye: null }); }
  private set(id: string, text: string) { const e = $(`#${id}`, this.root); if (e && e.textContent !== text) e.textContent = text; }
  private low = false;
  /** Companions that joined on this map. */
  joined = 0;
  private actText = ""; private actLeft = 0;
  /** What the leader is about to do, for a moment in the place of his name. */
  act(name: string) { this.actText = name; this.actLeft = 1.6; }
  /** How far down from the top the name of the leader, his question and the messages reach, in pixels. */ covered = 0; private coverWait = 0;
  private cover(dt: number) {
    if ((this.coverWait -= dt) > 0) return; this.coverWait = 0.2; const from = this.root.getBoundingClientRect().top; this.covered = 0;
    if (!$("#boss", this.root).hidden) for (const id of ["boss", "lure", "banner"]) { const e = $(`#${id}`, this.root); if (!e.hidden) this.covered = Math.max(this.covered, e.getBoundingClientRect().bottom - from); }
  }
  private badge(id: string, n: number | string) { const e = $(`#${id}`, this.root); if (!e) return; e.hidden = !n; this.set(id, String(n)); }
  private tools = "";
  /** A hero has been close to this place. */ private knows(p: { x: number; y: number }) { return !!this.seen[Math.floor(p.y) * this.game.map.width + Math.floor(p.x)]; }
  update(dt: number) {
    if (this.game.save.tools.join() !== this.tools) { const joined = this.joined; this.show(this.game); this.joined = joined; }
    const g = this.game, h = g.hero, s = g.save, near = g.nearby();
    const part = (id: string, n: number) => $(id, this.root).style.setProperty("--n", String(Math.max(0, Math.min(1, n)))); part("#life", h.health / g.sheet.health); part("#vigor", h.vigor / 100); const low = !h.dead && h.health < g.sheet.health * 0.33; if (this.low !== low) { this.low = low; this.root.classList.toggle("low", low); if (low) this.warn(); } part("#shell", h.shell / g.sheet.health); this.set("lifeN", String(Math.ceil(h.health + h.shell))); this.set("vigorN", String(Math.floor(h.vigor)));
    this.set("lv", `Level ${s.level}`); const xp = `${s.level >= BALANCE.levelMax ? 100 : (100 * s.xp) / xpNeeded(s.level)}%`; $("#xp", this.root).style.width = xp; if (g.stage) { this.set("lv2", `Level ${s.level}`); $("#xp2", this.root).style.width = xp; $("#vigor2", this.root).style.width = `${h.vigor}%`; } this.badge("ptN", pointsFree(s)); this.badge("bagN", g.found); this.badge("unitN", this.joined); if (this.canParty) this.badge("onlineN", this.online); this.badge("packN", pointsFree(s) + g.found + this.joined); this.paintTeam();
    this.set("goalAr", !g.stage ? "الْمُخَيَّم" : g.goal.done ? (this.knows(g.map.exit) ? "الْبَوَّابَةُ مَفْتُوحَة" : "أَيْنَ الْبَوَّابَة؟") : GOAL_ARABIC[g.stage.goal]);
    if (g.stage) {
      const steps = g.goal.need > 1 && !g.goal.done, way = $("#goalBar", this.root); way.hidden = !steps; if (steps) (way.firstElementChild as HTMLElement).style.width = `${Math.min(100, (100 * g.goal.have) / g.goal.need)}%`;
      this.set("goal", g.goal.need > 1 && !g.goal.done ? `${g.goal.text} (${g.goal.have}/${g.goal.need})` : g.goal.done && !this.knows(g.map.exit) ? "The gate is open. Find it" : g.goal.text);
      g.kind.skills.forEach((k, i) => { const b = $(`.s${i}`, this.root), locked = s.level < k.unlock, wait = h.waits[i]!; b.classList.toggle("locked", locked); b.classList.toggle("poor", !locked && h.vigor < k.cost); b.classList.toggle("wait", !locked && wait > 0.05); (b.querySelector("i") as HTMLElement).style.setProperty("--left", String(locked ? 1 : Math.min(1, wait / (k.cooldown || 1)))); const t = locked ? `Lv ${k.unlock}` : wait > 0.05 ? wait.toFixed(wait < 1 ? 1 : 0) : ""; const e = b.querySelector("span")!; if (e.textContent !== t) e.textContent = t; });
      this.set("dodges", String(h.dodges)); this.set("potions", String(h.potions)); $(".potion", this.root).classList.toggle("poor", !h.potions || h.potionWait > 0); $(".dodge", this.root).classList.toggle("poor", !h.dodges || h.vigor < BALANCE.dodgeCost); this.root.classList.toggle("spent", h.vigor < 20); $(".vigor", this.root).classList.toggle("tired", h.vigor < 20);
      this.root.querySelectorAll<HTMLElement>("[data-supply]").forEach((b, i) => { const n = h.belt[i] ?? 0, left = [h.fresh / BALANCE.staminaTime, h.strong / BALANCE.foodTime, h.sturdy / BALANCE.foodTime][i]!; b.classList.toggle("none", !n && left <= 0); b.classList.toggle("on", left > 0); (b.querySelector("i") as HTMLElement).style.transform = `scaleY(${left})`; const e = b.querySelector("em")!, t = String(n); if (e.textContent !== t) e.textContent = t; });
      s.tools.forEach((id, i) => { const b = this.root.querySelector<HTMLElement>(`.t${i}`), wait = h.toolWaits[i]!; if (!b) return; (b.querySelector("i") as HTMLElement).style.setProperty("--left", String(Math.min(1, wait / GADGET[id].wait))); b.classList.toggle("wait", wait > 0.05); b.classList.toggle("on", (id === "oil" ? h.oily : id === "plates" ? h.plated : id === "coffee" ? h.quick : id === "boots" ? h.swift : id === "bush" ? h.unseen : 0) > 0); b.classList.toggle("poor", h.vigor < GADGET[id].cost); const t = wait > 0.05 ? String(Math.ceil(wait)) : "", e = b.querySelector("span")!; if (e.textContent !== t) e.textContent = t; });
      this.paintArrows(); if (g.stage.daily) this.set("clock", clock(g.time * 1000));
      const boss = g.foes.find(f => f.boss && f.state !== "sleep"), box = $("#boss", this.root); box.hidden = !boss; if (boss) { const act = (this.actLeft -= dt) > 0 ? this.actText : ""; box.classList.toggle("doing", !!act); this.set("bossName", act || `${boss.boss!.name} · ${boss.boss!.ar}`); (box.querySelector("u") as HTMLElement).style.width = `${(100 * boss.health) / boss.max}%`; } this.lure.step(dt); const might = g.lure?.might ?? 0, m = $("#might", this.root); m.hidden = !might; this.set("might", `Stronger ${"▲".repeat(might)}`);
    } else this.set("goal", "Camp");
    const text = near ? { chest: "Open chest", wordchest: "Open word chest", well: "Drink", cage: "Free the traveler", exit: g.goal.done ? "Leave through the gate" : "Gate (closed)", ...PLACES, keg: "Light the keg", keeper: "Talk to the gatekeeper", gatekeep: "Talk to the gatekeeper", teller: g.told ? "Ask again" : "Talk to the treasure keeper", pick: "Open this chest", merchant: "Talk to the merchant", guide: g.asked.guide ? "Ask again" : "Talk to the road guide", fork: "Take this way", lost: g.held ? "Give this to him" : g.asked.lost ? "Ask again" : "Talk to the lost traveler", ware: "Take this", door: near.lock && g.hasKey(near.lock) ? "Open the door" : "Door (locked)", key: "", jar: "", pile: "", sign: "" }[near.type] : "", ar = near ? ({ keg: "أَشْعِلْ", keeper: "السَّلَامُ عَلَيْكُمْ", gatekeep: "السَّلَامُ عَلَيْكُمْ", teller: "أَيْنَ الْكَنْز؟", pick: "اِفْتَحْ", merchant: "بِكَمْ هَذَا؟", guide: "أَيْنَ الطَّرِيق؟", fork: "هُنَا؟", lost: g.held ? "تَفَضَّلْ" : "مَاذَا تُرِيد؟", ware: "خُذْ", door: near.lock && g.hasKey(near.lock) ? "اِفْتَحْ" : "مُغْلَق", chest: "اِفْتَحْ", wordchest: "اِفْتَحْ", well: "اِشْرَبْ", cage: "حَرِّرْ", exit: g.goal.done ? "هَيَّا!" : "مُغْلَق", smith: "الْحَدَّاد", camp: "الْخَيْمَة", travel: "السَّفَر", units: "الرِّفَاق", trader: "التَّاجِر", cook: "الطَّبَّاخ", spring: "الْبِئْر", orchard: "الْبُسْتَان", bakery: "الْمَخْبَز", guests: "دَارُ الضُّيُوف", shop: "الْمَتْجَر", library: "الْمَكْتَبَة", farm: "الْحَقْل", wood: "الْوَرْشَة", school: "الْمَدْرَسَة", stable: "الْإِسْطَبْل" } as Partial<Record<string, string>>)[near.type] ?? "" : "", use = $("#use", this.root); if (this.shown !== text) { this.shown = text; use.hidden = !text; use.innerHTML = `${icon("hand")}<span>${text}</span><i lang="ar">${ar}</i><kbd>${this.controls.name("use")}</kbd>`; }
    if (this.roadText && this.roadLeft >= 0) { this.roadLeft = Math.max(0, this.roadLeft - dt); const t = `${this.roadText} ${Math.ceil(this.roadLeft)}`, e = $("#road span", this.root); if (e.textContent !== t) e.textContent = t; }
    if (g.shared) paintMates($("#mates", this.root), g.players.filter(p => p !== g.me).map(p => ({ id: p.id, name: p.name, part: p.hero.health / p.sheet.health, down: p.hero.dead ? 1 : 0, away: p.away, ails: ailsOf(p.hero) })));
    this.paintIlls();
    if ((this.miniWait -= dt) <= 0) { this.miniWait = 0.1; this.paintMini(); }
    this.calm(dt); this.stepOffer(dt); this.speak(dt); this.cover(dt);
  }
  /** What raiders did to the own hero, below its feet, with the seconds that are left. */
  private paintIlls() {
    const h = this.game.hero, box = $("#ills", this.root), list = h.dead ? [] : ailsOf(h), key = list.map(a => a.id).join(); if ((box.dataset.ill ?? "") === key && !key) return;
    if ((box.dataset.ill ?? "") !== key) { box.dataset.ill = key; box.innerHTML = list.map(a => `<span style="--c:${a.color}"><img src="${markUrl(`ail${a.id}`)}" alt=""><b>${a.name}</b><bdi lang="ar">${a.ar}</bdi><em></em></span>`).join(""); this.root.classList.toggle("glued", h.sticky > 0); }
    list.forEach((a, i) => { const e = box.children[i]!.querySelector("em")!, t = String(Math.ceil(h[a.id])); if (e.textContent !== t) e.textContent = t; });
  }
  private notices = new Notices(); private waiting: { html: string; color: string }[] = []; private fighting = 0; private goalAge = 0; private goalWas = ""; private open3 = 0; private warned = 0;
  /** A small line about something found or done. On a phone it shares its place with the large messages and waits for them. */
  toast(html: string, color = "") { this.waiting.push({ html, color }); if (this.waiting.length > 5) this.waiting.shift(); }
  /** A large message. Only one is shown at a time, see core/notices.ts. rank: 1 ordinary, 2 a great find, 3 something to act on now. */
  banner(title: string, sub = "", color = "", ar = "", rank = color ? 2 : 1, look = "") {
    const b = $("#banner", this.root), time = color ? 3.4 : readTime(sub.length, 1.9, 3.4);
    this.notices.add({ rank, time, keep: 10, hide: () => { b.hidden = true; }, show: () => { b.hidden = false; b.className = `banner${color ? " great" : ""}${look ? ` ${look}` : ""}`; b.style.setProperty("--c", color); b.replaceChildren(Object.assign(document.createElement("b"), { textContent: title }), ...(ar ? [Object.assign(document.createElement("i"), { textContent: ar, lang: "ar", dir: "rtl" })] : []), Object.assign(document.createElement("span"), { textContent: sub })); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; b.style.animationDuration = `${time}s`; } });
  }
  /** A great moment: a level, an epic or legendary find, or a beaten leader. Each has its own look. */
  great(look: "level" | "epic" | "legend" | "fell", title: string, sub: string, color: string, ar = "") { this.banner(title, sub, color, ar, 2, look); }
  /** A better find, with a button to put it on. It waits until no raider is close, and then stays for 9 seconds. */
  offer(o: Offer) { if (!this.offered || !this.offered.still() || o.gain >= this.offered.gain) { this.offered = o; this.offerLeft = 9; this.offerShown = false; } }
  private offered: Offer | null = null; private offerLeft = 0; private offerShown = false;
  private stepOffer(dt: number) {
    const b = $<HTMLButtonElement>("#offer", this.root), o = this.offered; if (o && (this.offerLeft <= 0 || !o.still())) this.offered = null;
    const on = !!this.offered && this.fighting <= 0 && !this.notices.now; b.hidden = !on; if (!on || !o) return; this.offerLeft -= dt;
    if (!this.offerShown) { this.offerShown = true; b.innerHTML = o.html; b.style.setProperty("--c", o.color); b.onclick = () => { this.offered = null; b.hidden = true; if (o.still()) o.take(); }; }
  }
  /** The sign for low health. The bar at the feet, the edges and the heartbeat go on after it. */
  private warn() { if (this.warned > 0) return; this.warned = 10; const e = $("#danger", this.root); this.notices.add({ rank: 3, time: 2.2, keep: 4, still: () => this.low, show: () => { e.hidden = false; }, hide: () => { e.hidden = true; } }); }
  /** Bag, skills and companions behind one button lie open for some seconds. */
  private unpack(seconds: number) { this.open3 = seconds; this.root.classList.toggle("unpacked", seconds > 0); }
  /** While raiders are close only what a fight needs is shown. */
  private calm(dt: number) {
    const g = this.game, h = g.hero, close = !!g.stage && g.foes.some(f => f.state !== "sleep" && (f.boss || Math.hypot(f.x - h.x, f.y - h.y) < 9)); this.fighting = close ? 2.5 : this.fighting - dt; this.warned -= dt;
    if (this.open3 > 0 && (this.open3 -= dt) <= 0) this.unpack(0);
    const goal = $("#goal", this.root).textContent!; if (goal !== this.goalWas) { this.goalWas = goal; this.goalAge = 0; } this.goalAge += dt;
    this.root.classList.toggle("fight", this.fighting > 0); $("#aim", this.root).classList.toggle("brief", !!g.stage && this.goalAge > 8);
  }
  private speak(dt: number) {
    this.notices.step(dt); const touch = isTouch(), wait = touch && !!this.notices.now, box = $("#toasts", this.root); this.root.classList.toggle("speaking", !!this.notices.now); if (wait) return;
    for (const e of [...box.children] as HTMLElement[]) { const left = Number(e.dataset.left) - dt; e.dataset.left = String(left); if (left <= 0) e.remove(); }
    while (this.waiting.length && box.children.length < (touch ? 2 : 3)) { const { html, color } = this.waiting.shift()!, e = document.createElement("div"); e.innerHTML = html.startsWith("<img") ? html.replace(/^(<img[^>]*>)([^]*)$/, "$1<span>$2</span>") : `<span>${html}</span>`; const time = readTime(e.textContent!.length, 2.4, 5.5); e.dataset.left = String(time); e.style.animationDuration = `${time}s`; if (color) e.style.borderColor = color; box.append(e); }
  }
  /** A word from a road sign, for as long as it takes to read. */
  word(html: string) { const b = $("#word", this.root); b.innerHTML = html; clearTimeout(this.wordOff); this.wordOff = window.setTimeout(() => { b.innerHTML = ""; }, 7000); }
  private wordOff = 0;
  /** What someone on this map said, to be read again at any time. It lies open at first, and one tap makes it a small button and back. */
  private told: Told[] = []; private toldFor: Game | null = null; private toldOpen = false; private toldHelp = false;
  tell(t: Told, open = true) { this.told = [t, ...this.told.filter(x => x.who !== t.who)]; this.toldOpen = open; this.toldHelp = false; this.paintTold(); }
  /** Keeps the bar as it is, but shows what is carried for him now. */
  carries(who: string, held: WareId) { const t = this.told.find(t => t.who === who); if (t) { t.held = held; this.paintTold(); } }
  /** A friend called a word: it stands beside the own part, or comes as a small line when that is closed. html: name and word. */
  hears(who: string, html: string) { const t = this.told.find(t => t.who === who); if (t) { t.heard = [...(t.heard ?? []), html].slice(-2); this.paintTold(); } if (!t || !this.toldOpen || this.told[0] !== t) this.toast(html, "#8fe07a"); }
  /** The next word that is called gets "not" before it. */ private not = false;
  untell(who: string) { this.told = this.told.filter(x => x.who !== who); this.toldOpen = false; this.paintTold(); }
  private paintTold() {
    const box = $("#told", this.root), top = this.told[0]; box.hidden = !top; box.classList.toggle("open", this.toldOpen); if (!top) { box.innerHTML = ""; return; }
    const flip = () => { this.toldOpen = !this.toldOpen; play("click"); this.paintTold(); };
    if (!this.toldOpen) { box.innerHTML = `<button data-flip aria-expanded="false" aria-label="Read again what the ${top.who.toLowerCase()} said">${faceOf(top.art, 34)}<span>What he said</span>${top.held ? `<img src="${wareUrl(top.held)}" alt="" width="30" height="30">` : ""}</button>`; $("[data-flip]", box).onclick = flip; return; }
    const hides = this.told.some(t => t.hide);
    box.innerHTML = `<header><b>${top.who}</b>${hides ? `<button data-en aria-pressed="${this.toldHelp}" aria-label="Show English">${LANGUAGES[lang()].short}</button>` : ""}<button data-flip aria-expanded="true" aria-label="Make it small">${icon("close")}</button></header>${this.told.map((t, i) => `${i ? `<details><summary>${t.who}</summary>` : "<section>"}${t.note ?? ""}${t.lines.map(([ar, en]) => `<div class="line"><p class="ar" lang="ar">${ar}</p>${canSpeak() ? `<button class="say" data-say="${ar}" aria-label="Listen">${icon("sound")}</button>` : ""}<p class="tr">${pronounce(ar)}</p>${!t.hide || this.toldHelp ? `<p class="en">${en}</p>` : ""}</div>`).join("")}${t.held ? `<p class="holds"><img src="${wareUrl(t.held)}" alt="" width="40" height="40"> You carry this for him</p>` : ""}${t.calls && this.game.shared ? `${t.heard ? `<div class="heard1" role="status">${t.heard.map(h => `<p>${h}</p>`).join("")}</div>` : ""}<div class="calls"><p>Tell your friends:</p><button data-not aria-pressed="${this.not}"><bdi lang="ar">لَيْسَ</bdi><small>not</small></button>${t.calls.map(n => `<button data-shout="${n}"><bdi lang="ar">${callText(n)}</bdi></button>`).join("")}</div>` : ""}${i ? "</details>" : "</section>"}`).join("")}`;
    box.querySelectorAll<HTMLElement>("[data-shout]").forEach(b => (b.onclick = () => { this.game.shout(Number(b.dataset.shout) + (this.not ? NOT : 0)); play("click"); if (this.not) { this.not = false; this.paintTold(); } })); const not = box.querySelector<HTMLElement>("[data-not]"); if (not) not.onclick = () => { this.not = !this.not; play("click"); this.paintTold(); };
    $("[data-flip]", box).onclick = flip; const en = box.querySelector<HTMLElement>("[data-en]"); if (en) en.onclick = () => { this.toldHelp = !this.toldHelp; play("click"); this.paintTold(); }; box.querySelectorAll<HTMLElement>("[data-say]").forEach(b => (b.onclick = () => speak(b.dataset.say!)));
  }
  /** Only places a hero has been near are drawn. */
  private paintMini() {
    const g = this.game, h = g.hero; for (const p of g.players) look(g.map, this.seen, p.hero);
    drawMap(this.mini.getContext("2d")!, g, this.seen, { w: 300, h: 220, k: 0.2, x: sx(h.x, h.y), y: sy(h.x, h.y) }, 1, Scene.colorOf); this.paintLarge();
  }
  /** The window with the large map, while it is open. Alone the journey waits, so it is drawn once; with friends it goes on. */
  large: () => HTMLElement | null = () => null; private largeOf = "";
  private paintLarge() {
    const box = this.large(); if (!box) { this.largeOf = ""; return; }
    const canvas = $<HTMLCanvasElement>("canvas", box), dpr = Math.min(3, devicePixelRatio || 1), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr), key = `${w} ${h}`; if (!w || !h || (key === this.largeOf && canvas.width === w && !this.game.shared)) return; this.largeOf = key;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const text = Number.parseFloat(getComputedStyle(canvas).fontSize) * dpr, view = fit(this.game.map, this.seen, w, h, 24 * dpr, 0.4 * dpr), /** On a long map the marks are smaller, so they do not cover the rooms. */ marks = Math.max(0.6, Math.min(0.85, (view.k / dpr) * 9)), on = drawMap(canvas.getContext("2d")!, this.game, this.seen, view, marks * dpr, Scene.colorOf, { font: text });
    const list = $(".signs", box), html = (Object.keys(SIGNS) as Sign[]).filter(s => on.has(s) && s !== "place").map(s => `<li><i class="${s}" style="--c:${SIGNS[s].color}"></i>${SIGNS[s].name}</li>`).join(""); if (list.dataset.on !== [...on].sort().join()) { list.dataset.on = [...on].sort().join(); list.innerHTML = html; this.largeOf = ""; }
  }
}
