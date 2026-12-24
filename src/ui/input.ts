import { noInput, type Input } from "../core/game";
import { screenToWorldDir } from "../render/iso";
import type { Scene } from "../render/scene";

/** What a key does. "click": the mouse walks and attacks, so the left hand has QWER. "keys": WASD walks, the mouse only aims. */
export interface Keys { skills: string[][]; potion: string[]; /** Stamina potion, dates, soup. */ supplies: string[][]; /** Gadgets. */ tools: string[][]; /** Changes the arrows. */ arrows: string; dodge: string[]; units: string[][]; use: string; stop?: string; attack: string }
const DIGITS = { units: [["Digit7"], ["Digit8"], ["Digit9"]], skills: ["Digit1", "Digit2", "Digit3", "Digit4"] };
export const KEYS: Record<"click" | "keys", Keys> = {
  click: { skills: ["KeyQ", "KeyW", "KeyE", "KeyR"].map((k, i) => [k, DIGITS.skills[i]!]), potion: ["KeyD", "Digit5"], supplies: [["KeyG"], ["KeyZ"], ["KeyX"]], tools: [["KeyT"], ["KeyC"], ["KeyV"]], arrows: "KeyY", dodge: ["Space", "ShiftLeft", "Digit6"], units: DIGITS.units, use: "KeyF", stop: "KeyS", attack: "KeyA" },
  keys: { skills: DIGITS.skills.map(k => [k]), potion: ["KeyQ", "Digit5"], supplies: [["KeyR"], ["KeyZ"], ["KeyX"]], tools: [["KeyF"], ["KeyC"], ["KeyV"]], arrows: "KeyY", dodge: ["Space", "ShiftLeft", "Digit6"], units: DIGITS.units, use: "KeyE", attack: "KeyJ" },
};
export const keyName = (code: string) => code.replace(/^Key|^Digit/, "");

/** Keyboard and mouse, and a stick under the left thumb. The buttons on the right are in the HUD. */
export class Controls {
  readonly keys = new Set<string>(); readonly held = new Set<string>(); private once = { skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1 }; private stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null; private tap: { id: number; x: number; y: number; at: number } | null = null;
  readonly mouse: { x: number; y: number; down: boolean; used: number } = { x: 0, y: 0, down: false, used: 0 }; mode: "click" | "keys" = "click"; private again = 0; private walked = -1e9;
  /** The next kind of arrows, as a number for Input.load. */ nextArrows = () => -1;
  onKey: (code: string) => void = () => {}; active = false;
  /** A click on the world, in window pixels. fresh: just pressed; otherwise the button is held. */
  onOrder: (x: number, y: number, fresh: boolean, /** Only a raider or a thing counts: a thumb that walks also touches the ground. */ loose?: boolean) => void = () => {}; onStop = () => {}; onNearest = () => {};
  constructor(private host: HTMLElement, private stickView: () => HTMLElement | null) {
    addEventListener("keydown", e => {
      if ((e.target as HTMLElement).matches?.("input,select")) return;
      if (this.active && ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) e.preventDefault();
      if (e.repeat || e.ctrlKey || e.metaKey) return; this.keys.add(e.code); if (this.active) this.keyDown(e.code); this.onKey(e.code);
    });
    addEventListener("keyup", e => this.keys.delete(e.code)); addEventListener("blur", () => this.release());
    host.addEventListener("pointerdown", e => {
      if (!this.active || (e.target as HTMLElement).closest("button,.panel,.modal")) return;
      if (e.pointerType === "mouse") {
        this.move(e);
        if (this.mode === "click") { if (e.button === 0 || e.button === 2) { this.mouse.down = true; this.again = performance.now() + 200; this.onOrder(e.clientX, e.clientY, true); } }
        else { if (e.button === 0) this.mouse.down = true; if (e.button === 2) this.press("skill", 0); }
      } else { if (!this.tap) this.tap = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now() }; if (!this.stick && e.clientX < innerWidth * 0.6) this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; }
    });
    addEventListener("pointermove", e => { if (e.pointerType === "mouse") this.move(e); const s = this.stick; if (this.tap?.id === e.pointerId && Math.hypot(e.clientX - this.tap.x, e.clientY - this.tap.y) > 12) this.tap = null; if (s?.id === e.pointerId) { const dx = e.clientX - s.x, dy = e.clientY - s.y, n = Math.hypot(dx, dy), k = n > 52 ? 52 / n : 1; if (n > 52) { s.x += dx * (1 - k); s.y += dy * (1 - k); } s.dx = (dx * k) / 52; s.dy = (dy * k) / 52; if (Math.hypot(s.dx, s.dy) > 0.2) this.walked = performance.now(); this.paint(); } });
    const up = (e: PointerEvent) => {
      if (e.pointerType === "mouse") this.mouse.down = false;
      // a short tap on the world is an order, like a click
      if (this.tap?.id === e.pointerId) { if (e.type === "pointerup" && this.active && performance.now() - this.tap.at < 280) this.onOrder(this.tap.x, this.tap.y, true, performance.now() - this.walked < 4000 || this.held.size > 0); this.tap = null; }
      if (this.stick?.id === e.pointerId) { this.stick = null; this.paint(); }
    }; addEventListener("pointerup", up); addEventListener("pointercancel", up);
    host.addEventListener("contextmenu", e => e.preventDefault());
  }
  get map(): Keys { return KEYS[this.mode]; }
  private keyDown(code: string) {
    const m = this.map, n = m.skills.findIndex(k => k.includes(code)), u = m.units.findIndex(k => k.includes(code));
    if (n >= 0) this.press("skill", n); if (u >= 0) this.press("unit", u); if (m.dodge.includes(code)) this.press("dodge"); if (m.potion.includes(code)) this.press("potion"); const b = m.supplies.findIndex(k => k.includes(code)); if (b >= 0) this.press("supply", b + 1); const t = m.tools.findIndex(k => k.includes(code)); if (t >= 0) this.press("tool", t); if (code === m.arrows) this.press("load", this.nextArrows());
    if (code === m.stop) this.onStop(); if (this.mode === "click" && code === m.attack) this.onNearest();
  }
  private move(e: PointerEvent) { this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.mouse.used = performance.now(); }
  private paint() { const v = this.stickView(); if (!v) return; const s = this.stick; v.classList.toggle("rest", !s); if (!s) { v.style.transform = (v.firstElementChild as HTMLElement).style.transform = ""; return; } { const r = this.host.getBoundingClientRect(); v.style.transform = `translate(${s.x - r.left}px,${s.y - r.top}px)`; (v.firstElementChild as HTMLElement).style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
  press(kind: "skill" | "dodge" | "potion" | "supply" | "tool" | "load" | "unit", n = 0) { if (kind === "skill" || kind === "tool" || kind === "load" || kind === "unit" || kind === "supply") this.once[kind] = n; else this.once[kind] = true; }
  release() { this.keys.clear(); this.held.clear(); this.mouse.down = false; this.stick = this.tap = null; this.once = { skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1 }; this.paint(); }
  /** A skill button is held down. */
  get holding() { return [0, 1, 2, 3].some(i => this.held.has(`skill${i}`) || this.map.skills[i]!.some(c => this.keys.has(c))); }
  read(scene: Scene): Input {
    const k = (...c: string[]) => Number(c.some(x => this.keys.has(x))), input = noInput(), s = this.stick, wasd = this.mode === "keys", w = (c: string) => (wasd ? [c] : []);
    const dir = screenToWorldDir(s ? s.dx : k(...w("KeyD"), "ArrowRight") - k(...w("KeyA"), "ArrowLeft"), s ? s.dy : k(...w("KeyS"), "ArrowDown") - k(...w("KeyW"), "ArrowUp")); input.x = dir.x; input.y = dir.y;
    input.attack = (wasd && (this.mouse.down || !!k("KeyJ"))) || this.held.has("attack"); input.dodge = this.once.dodge; input.potion = this.once.potion; input.supply = this.once.supply; input.tool = this.once.tool; input.load = this.once.load; input.unit = this.once.unit;
    // a held skill button goes on; a tap counts once
    const heldSkill = [0, 1, 2, 3].find(i => this.held.has(`skill${i}`) || this.map.skills[i]!.some(c => this.keys.has(c))); input.skill = this.once.skill >= 0 ? this.once.skill : heldSkill ?? -1; this.once = { skill: -1, dodge: false, potion: false, supply: -1, tool: -1, load: -1, unit: -1 };
    if (this.mode === "click" && this.mouse.down && performance.now() > this.again) { this.again = performance.now() + 90; this.onOrder(this.mouse.x, this.mouse.y, false); }
    const recent = this.mouse.used && (this.mode === "click" || performance.now() - this.mouse.used < 4000);
    if (!s && !this.held.size && recent && ((wasd && this.mouse.down) || input.skill >= 0 || input.tool >= 0 || (input.dodge && !wasd))) { const r = this.host.getBoundingClientRect(); input.aim = scene.pointAt(this.mouse.x - r.left, this.mouse.y - r.top); }
    return input;
  }
}
