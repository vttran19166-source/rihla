import { CALL } from "../content/calls";
import { GADGET } from "../content/gadgets";
import { ARROWS } from "../content/arrows";
import { usesArrows } from "../core/arrows";
import { SUPPLIES } from "../content/supplies";
import { GOAL_ARABIC } from "../content/acts";
import { BALANCE } from "../content/balance";
import type { Game } from "../core/game";
import { pointsFree, xpNeeded } from "../core/hero";
import { tileAt } from "../core/map";
import { dressed } from "../core/look";
import { baseFor } from "../core/items";
import { iconUrl, itemUrl } from "../render/armor";
import { heroView } from "../render/rig";
import { sx, sy } from "../render/iso";
import { faceOf } from "../render/art";
import { Scene } from "../render/scene";
import { paintMates } from "./party";
import { keyName, type Controls } from "./input";
import { Notices, readTime } from "../core/notices";
import { isTouch } from "../platform/device";
import { $, icon } from "./dom";
import { emblem, SUPPLY_ART } from "./icons";

interface Offer { html: string; color: string; gain: number; still: () => boolean; take: () => void }
/** Everything on top of the world while playing. */
export class Hud {
  private seen!: Uint8Array; private game!: Game; private mini!: HTMLCanvasElement; private shown = ""; private miniWait = 0; private team = ""; onOpen: (panel: "bag" | "skills" | "menu" | "units" | "party") => void = () => {}; onUse = () => {}; onCall = () => {}; onChoice = (_ar: string) => {}; onWait = () => {}; onWords = () => {}; onAgree = () => {}; /** There is a server to play together. */ canParty = false; private roadLeft = 0; private roadText = "";
  /** The party is about to leave. left: seconds, or -1 without a countdown; mine: this player still has to answer; host: this player can stop it; wish: a friend suggested it, and the host decides. */
  road(text: string, left = -1, mine = false, host = false, wish = false) { this.roadText = text; this.roadLeft = left; const box = $("#road", this.root), stop = $("[data-wait]", box); box.hidden = !text; box.querySelector("span")!.textContent = text; $("[data-words]", box).hidden = !mine; $("[data-agree]", box).hidden = !wish; stop.hidden = !host; stop.textContent = wish ? "No" : "Stop"; }
  /** The connection to the party is broken, or "" when it is back. */
  trouble(text: string) { const e = $("#trouble", this.root); e.hidden = !text; e.textContent = text; }
  constructor(private root: HTMLElement, private controls: Controls) {}
  show(game: Game) {
    this.game = game; this.notices.clear(); this.offered = null; this.waiting = []; this.fighting = this.goalAge = 0; this.goalWas = ""; this.unpack(0); this.root.classList.remove("fight", "speaking"); this.tools = game.save.tools.join(); this.seen = new Uint8Array(game.map.tiles.length); this.shown = ""; const k = game.kind, keys = this.controls.map;
    this.root.innerHTML = `
      <div class="top"><button class="face" data-open="menu" aria-label="Menu">${heroView(dressed(game.save), 50, 50, "face")}</button><div class="who"><span id="lv"></span><i class="bar xp"><u id="xp"></u></i></div>
        <div class="goal" id="aim"><span id="goal"></span><i class="bar" id="goalBar" hidden><u></u></i><i id="goalAr" lang="ar" dir="rtl"></i></div><canvas id="mini" width="300" height="220" aria-label="Map of the area"></canvas></div>
      <div class="boss" id="boss" hidden><b></b><i class="bar"><u></u></i></div>
      <div class="banner" id="banner" hidden></div><div id="word" role="status"></div><div class="toasts" id="toasts" role="status"></div><button id="offer" class="offer" hidden></button>
      <div class="stick rest" id="stick"><i></i></div>
      <button class="use" id="use" hidden></button>
      <div class="peril" id="danger" hidden><b lang="ar">خَطَر</b><span>Danger</span></div>
      <div class="globe life"><div class="fill"><i id="life"></i><i id="shell"></i></div><b id="lifeN"></b></div>
      <div class="side"><button class="pack" data-pack aria-label="Bag, skills and companions">${emblem("bag")}<em id="packN" hidden></em></button><button data-open="bag" aria-label="Bag">${emblem("bag")}<em id="bagN" hidden></em></button><button data-open="skills" aria-label="Skills">${emblem("skills")}<em id="ptN" hidden></em></button><button data-open="units" aria-label="Companions">${emblem("units")}<em id="unitN" hidden></em></button>${this.canParty ? `<button data-open="party" aria-label="Play together">${emblem("party")}</button>` : ""}</div><div class="team" id="team"></div><div class="mates" id="mates"></div><div class="road" id="road" hidden><span></span><button class="main" data-words hidden>Answer</button><button class="main" data-agree hidden>Go</button><button data-wait hidden>Stop</button></div><div class="trouble" id="trouble" role="status" hidden></div>
      ${game.stage ? `<div class="pad"><div class="wing"><button class="attack" data-hold="attack" aria-label="${game.basic.name}"><img id="arm" alt=""></button>
        ${k.skills.map((s, i) => `<button class="skill s${i}" data-hold="skill${i}" data-i="${i}" aria-label="${s.name}">${emblem(s.id)}<i></i><kbd>${keyName(keys.skills[i]![0]!)}</kbd><span></span></button>`).join("")}
        <i class="thin"><u id="vigor2"></u></i></div><div class="mid" id="lv2"></div><div class="wing aft"><button class="dodge" data-tap="dodge" aria-label="Dodge">${emblem("dodge")}<kbd>Space</kbd><em id="dodges"></em></button><button class="potion" data-tap="potion" aria-label="Potion">${emblem("potion")}<kbd>${keyName(keys.potion[0]!)}</kbd><em id="potions"></em></button>${SUPPLIES.slice(1).map((s, i) => `<button class="sup u${i + 1}" data-supply="${i + 1}" style="--c:${s.color}" aria-label="${s.name}">${emblem(SUPPLY_ART[s.id])}<i></i><kbd>${keyName(keys.supplies[i]![0]!)}</kbd><em></em></button>`).join("")}${game.save.tools.map((id, i) => `<button class="tool t${i}" data-tool="${i}" style="--c:${GADGET[id].color}" aria-label="${GADGET[id].name}">${emblem(id)}<i></i><kbd>${keyName(keys.tools[i]![0]!)}</kbd><span></span></button>`).join("")}${usesArrows(k.id) ? `<button class="quiver" data-arrows hidden><i></i><kbd>${keyName(keys.arrows)}</kbd><em></em></button>` : ""}<i class="thin xp2"><u id="xp2"></u></i></div></div>` : ""}
      <div class="globe vigor"><i id="vigor"></i><b id="vigorN"></b></div>`;
    this.dress(); this.team = ""; this.low = false; this.root.classList.remove("low");
    this.mini = $("#mini", this.root);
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
  private arrows = "";
  private paintArrows() {
    const b = this.root.querySelector<HTMLElement>("[data-arrows]"); if (!b) return; const q = this.game.hero.quiver, at = this.loaded, key = `${at} ${q.join()}`; if (key === this.arrows) return; this.arrows = key;
    const a = ARROWS[at - 1]; b.hidden = !q.some(n => n); b.style.setProperty("--c", a?.color ?? "#8a7a66"); b.querySelector("i")!.innerHTML = emblem(a ? `arrow${a.id}` : "arrowplain"); b.querySelector("em")!.textContent = a ? String(q[at - 1]) : "∞"; b.setAttribute("aria-label", `Arrows: ${a ? `${a.name}, ${q[at - 1]} left` : "plain"}. Change`);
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
    if (key !== this.team) { this.team = key; box.innerHTML = g.stage ? own.map((a, i) => `<button data-unit="${i}" aria-label="${a.kind.name}${a.star > 1 ? `: ${a.kind.abilityName}` : ""}">${faceOf(a.kind.art, 42)}<i class="cool"></i><u></u><span></span><kbd>${i + 7}</kbd><em>${a.star}★</em></button>`).join("") + (own.length ? `<div class="callbox"><button data-call aria-label="Call your companions: say ${CALL.ar}">${icon("mic")}<i class="cool"></i><span></span><kbd>H</kbd></button><div class="says" hidden></div></div>` : "") : ""; box.querySelectorAll<HTMLElement>("[data-unit]").forEach(b => (b.onpointerdown = () => this.controls.press("unit", Number(b.dataset.unit)))); const c = box.querySelector<HTMLElement>("[data-call]"); if (c) c.onclick = () => this.onCall(); }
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
  private badge(id: string, n: number | string) { const e = $(`#${id}`, this.root); if (!e) return; e.hidden = !n; this.set(id, String(n)); }
  private tools = "";
  update(dt: number) {
    if (this.game.save.tools.join() !== this.tools) { const seen = this.seen, joined = this.joined; this.show(this.game); this.seen = seen; this.joined = joined; }
    const g = this.game, h = g.hero, s = g.save, near = g.nearby();
    const part = (id: string, n: number) => $(id, this.root).style.setProperty("--n", String(Math.max(0, Math.min(1, n)))); part("#life", h.health / g.sheet.health); part("#vigor", h.vigor / 100); const low = !h.dead && h.health < g.sheet.health * 0.33; if (this.low !== low) { this.low = low; this.root.classList.toggle("low", low); if (low) this.warn(); } part("#shell", h.shell / g.sheet.health); this.set("lifeN", String(Math.ceil(h.health + h.shell))); this.set("vigorN", String(Math.floor(h.vigor)));
    this.set("lv", `Level ${s.level}`); const xp = `${s.level >= BALANCE.levelMax ? 100 : (100 * s.xp) / xpNeeded(s.level)}%`; $("#xp", this.root).style.width = xp; if (g.stage) { this.set("lv2", `Level ${s.level}`); $("#xp2", this.root).style.width = xp; $("#vigor2", this.root).style.width = `${h.vigor}%`; } this.badge("ptN", pointsFree(s)); this.badge("bagN", g.found); this.badge("unitN", this.joined); this.badge("packN", pointsFree(s) + g.found + this.joined); this.paintTeam();
    this.set("goalAr", !g.stage ? "الْمُخَيَّم" : g.goal.done ? "الْبَوَّابَة مَفْتُوحَة" : GOAL_ARABIC[g.stage.goal]);
    if (g.stage) {
      const steps = g.goal.need > 1 && !g.goal.done, way = $("#goalBar", this.root); way.hidden = !steps; if (steps) (way.firstElementChild as HTMLElement).style.width = `${Math.min(100, (100 * g.goal.have) / g.goal.need)}%`;
      this.set("goal", g.goal.need > 1 && !g.goal.done ? `${g.goal.text} (${g.goal.have}/${g.goal.need})` : g.goal.text);
      g.kind.skills.forEach((k, i) => { const b = $(`.s${i}`, this.root), locked = s.level < k.unlock, wait = h.waits[i]!; b.classList.toggle("locked", locked); b.classList.toggle("poor", !locked && h.vigor < k.cost); b.classList.toggle("wait", !locked && wait > 0.05); (b.querySelector("i") as HTMLElement).style.setProperty("--left", String(locked ? 1 : Math.min(1, wait / (k.cooldown || 1)))); const t = locked ? `Lv ${k.unlock}` : wait > 0.05 ? wait.toFixed(wait < 1 ? 1 : 0) : ""; const e = b.querySelector("span")!; if (e.textContent !== t) e.textContent = t; });
      this.set("dodges", String(h.dodges)); this.set("potions", String(h.potions)); $(".potion", this.root).classList.toggle("poor", !h.potions || h.potionWait > 0); $(".dodge", this.root).classList.toggle("poor", !h.dodges || h.vigor < BALANCE.dodgeCost); this.root.classList.toggle("spent", h.vigor < 20); $(".vigor", this.root).classList.toggle("tired", h.vigor < 20);
      this.root.querySelectorAll<HTMLElement>("[data-supply]").forEach((b, i) => { const n = h.belt[i] ?? 0, left = [h.fresh / BALANCE.staminaTime, h.strong / BALANCE.foodTime, h.sturdy / BALANCE.foodTime][i]!; b.classList.toggle("none", !n && left <= 0); b.classList.toggle("on", left > 0); (b.querySelector("i") as HTMLElement).style.transform = `scaleY(${left})`; const e = b.querySelector("em")!, t = String(n); if (e.textContent !== t) e.textContent = t; });
      s.tools.forEach((id, i) => { const b = this.root.querySelector<HTMLElement>(`.t${i}`), wait = h.toolWaits[i]!; if (!b) return; (b.querySelector("i") as HTMLElement).style.setProperty("--left", String(Math.min(1, wait / GADGET[id].wait))); b.classList.toggle("wait", wait > 0.05); b.classList.toggle("on", (id === "oil" ? h.oily : id === "plates" ? h.plated : id === "coffee" ? h.quick : id === "boots" ? h.swift : id === "bush" ? h.unseen : 0) > 0); b.classList.toggle("poor", h.vigor < GADGET[id].cost); const t = wait > 0.05 ? String(Math.ceil(wait)) : "", e = b.querySelector("span")!; if (e.textContent !== t) e.textContent = t; });
      this.paintArrows();
      const boss = g.foes.find(f => f.boss && f.state !== "sleep"), box = $("#boss", this.root); box.hidden = !boss; if (boss) { box.firstElementChild!.textContent = `${boss.boss!.name} · ${boss.boss!.ar}`; (box.querySelector("u") as HTMLElement).style.width = `${(100 * boss.health) / boss.max}%`; }
    } else this.set("goal", "Camp");
    const text = near ? { chest: "Open chest", wordchest: "Open word chest", well: "Drink", cage: "Free the traveler", exit: g.goal.done ? "Leave through the gate" : "Gate (closed)", smith: "Smithy", camp: "Hero tent", travel: "Travel", units: "Companions", trader: "Trader", cook: "Cook", keg: "Light the keg", jar: "", sign: "", farm: "Field", wood: "Workshop", school: "School", stable: "Stable" }[near.type] : "", ar = near ? ({ keg: "أَشْعِلْ", chest: "اِفْتَحْ", wordchest: "اِفْتَحْ", well: "اِشْرَبْ", cage: "حَرِّرْ", exit: g.goal.done ? "هَيَّا!" : "مُغْلَق", smith: "الْحَدَّاد", camp: "الْخَيْمَة", travel: "السَّفَر", units: "الرِّفَاق", trader: "التَّاجِر", cook: "الطَّبَّاخ", farm: "الْحَقْل", wood: "الْوَرْشَة", school: "الْمَدْرَسَة", stable: "الْإِسْطَبْل" } as Partial<Record<string, string>>)[near.type] ?? "" : "", use = $("#use", this.root); if (this.shown !== text) { this.shown = text; use.hidden = !text; use.innerHTML = `${icon("hand")}<span>${text}</span><i lang="ar">${ar}</i><kbd>${keyName(this.controls.map.use)}</kbd>`; }
    if (this.roadText && this.roadLeft >= 0) { this.roadLeft = Math.max(0, this.roadLeft - dt); const t = `${this.roadText} ${Math.ceil(this.roadLeft)}`, e = $("#road span", this.root); if (e.textContent !== t) e.textContent = t; }
    if (g.shared) paintMates($("#mates", this.root), g.players.filter(p => p !== g.me).map(p => ({ id: p.id, name: p.name, part: p.hero.health / p.sheet.health, down: p.hero.dead ? 1 : 0, away: p.away })));
    if ((this.miniWait -= dt) <= 0) { this.miniWait = 0.1; this.paintMini(); }
    this.calm(dt); this.stepOffer(dt); this.speak(dt);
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
  /** The map turns with the camera; only places the hero has been near are drawn. */
  private paintMini() {
    const g = this.game, m = g.map, h = g.hero, c = this.mini.getContext("2d")!, k = 0.2, W = 300, H = 220, r = 9;
    for (const { hero: h } of g.players) for (let y = Math.floor(h.y - r); y <= h.y + r; y++) for (let x = Math.floor(h.x - r); x <= h.x + r; x++) if (x >= 0 && y >= 0 && x < m.width && y < m.height && Math.hypot(x - h.x, y - h.y) < r) this.seen[y * m.width + x] = 1;
    c.clearRect(0, 0, W, H); c.save(); c.translate(W / 2 - sx(h.x, h.y) * k, H / 2 - sy(h.x, h.y) * k);
    const at = (x: number, y: number) => [sx(x, y) * k, sy(x, y) * k] as const;
    for (let y = Math.max(0, Math.floor(h.y - 26)); y < Math.min(m.height, h.y + 26); y++) for (let x = Math.max(0, Math.floor(h.x - 26)); x < Math.min(m.width, h.x + 26); x++) { const t = tileAt(m, x, y); if (!t || !this.seen[y * m.width + x]) continue; const [px, py] = at(x + 0.5, y + 0.5); c.fillStyle = t === 3 ? "#4ab2cc" : t === 5 || t === 8 ? "#c08a50" : t === 6 ? "#e6dcc6" : t === 7 ? "#b98a4a" : t === 2 ? "#f7dfa6" : t === 4 ? "#a98455" : "#d9b77c"; c.beginPath(); c.moveTo(px, py - 5.8); c.lineTo(px + 11, py); c.lineTo(px, py + 5.8); c.lineTo(px - 11, py); c.fill(); }
    const dot = (x: number, y: number, color: string, size: number) => { const [px, py] = at(x, y); c.fillStyle = "#2a1a12"; c.beginPath(); c.arc(px, py, size + 2.5, 0, 7); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(px, py, size, 0, 7); c.fill(); }, known = (x: number, y: number) => this.seen[Math.floor(y) * m.width + Math.floor(x)];
    for (const t of m.things) if (!t.used && known(t.x, t.y) && t.type !== "jar") dot(t.x, t.y, { exit: g.goal.done ? "#ffe14a" : "#b9a184", chest: "#ff9d2e", wordchest: "#2fc0b6", well: "#5fc9ef", cage: "#ffffff", sign: "#c9a6ff", keg: "#ff5a3c" }[t.type as "exit"] ?? "#ffffff", t.type === "exit" ? 8 : 5.5);
    for (const f of g.foes) if (known(f.x, f.y)) dot(f.x, f.y, f.sack ? "#ffe14a" : f.boss || f.captain ? "#ff2f2f" : "#e8553f", f.boss ? 9 : f.trait || f.sack ? 6 : 3.4);
    for (const p of g.players) if (p !== g.me && !p.away) dot(p.hero.x, p.hero.y, Scene.colorOf(p.id), p.hero.dead ? 4 : 6);
    dot(h.x, h.y, "#ffffff", 6.5); c.restore();
    // a pointer to where the goal is
    const goal = !g.stage ? null : g.goal.done ? m.exit : g.stage.goal === "rescue" ? m.things.filter(t => t.type === "cage" && !t.used).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] : g.stage.goal === "hunt" ? g.foes.filter(f => f.captain).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] : g.stage.goal === "road" ? [...g.foes].sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0] ?? m.exit : m.arena;
    if (goal && Math.hypot(goal.x - h.x, goal.y - h.y) > 7) { const dx = sx(goal.x, goal.y) - sx(h.x, h.y), dy = sy(goal.x, goal.y) - sy(h.x, h.y), a = Math.atan2(dy, dx), e = Math.min((W / 2 - 18) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 18) / Math.abs(Math.sin(a) || 1e-6)); c.save(); c.translate(W / 2 + Math.cos(a) * e, H / 2 + Math.sin(a) * e); c.rotate(a); c.fillStyle = "#ffe14a"; c.strokeStyle = "#2a1a12"; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -11); c.lineTo(-10, 11); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  }
}
