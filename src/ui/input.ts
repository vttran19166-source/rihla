import { noInput, type Input } from "../core/game";
import { screenToWorldDir } from "../render/iso";
import type { Scene } from "../render/scene";

/** Keyboard and mouse, and a stick under the left thumb. The buttons on the right are in the HUD. */
export class Controls {
  readonly keys = new Set<string>(); readonly held = new Set<string>(); private once = { skill: -1, dodge: false, potion: false }; private stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null; private mouse: { x: number; y: number; down: boolean; used: number } = { x: 0, y: 0, down: false, used: -1e9 };
  onKey: (code: string) => void = () => {}; active = false;
  constructor(private host: HTMLElement, private stickView: () => HTMLElement | null) {
    addEventListener("keydown", e => {
      if ((e.target as HTMLElement).matches?.("input,select")) return;
      if (this.active && ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.keys.add(e.code);
      const n = ["Digit1", "Digit2", "Digit3", "Digit4"].indexOf(e.code); if (n >= 0) this.press("skill", n); if (e.code === "Space" || e.code === "ShiftLeft") this.press("dodge"); if (e.code === "KeyQ") this.press("potion"); this.onKey(e.code);
    });
    addEventListener("keyup", e => this.keys.delete(e.code)); addEventListener("blur", () => this.release());
    host.addEventListener("pointerdown", e => {
      if (!this.active || (e.target as HTMLElement).closest("button,.panel,.modal")) return;
      if (e.pointerType === "mouse") { this.move(e); if (e.button === 0) this.mouse.down = true; if (e.button === 2) this.press("skill", 0); }
      else if (!this.stick && e.clientX < innerWidth * 0.6) { this.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; this.paint(); }
    });
    addEventListener("pointermove", e => { if (e.pointerType === "mouse") this.move(e); const s = this.stick; if (s?.id === e.pointerId) { const dx = e.clientX - s.x, dy = e.clientY - s.y, n = Math.hypot(dx, dy), k = n > 52 ? 52 / n : 1; if (n > 52) { s.x += dx * (1 - k); s.y += dy * (1 - k); } s.dx = (dx * k) / 52; s.dy = (dy * k) / 52; this.paint(); } });
    const up = (e: PointerEvent) => { if (e.pointerType === "mouse") this.mouse.down = false; if (this.stick?.id === e.pointerId) { this.stick = null; this.paint(); } }; addEventListener("pointerup", up); addEventListener("pointercancel", up);
    host.addEventListener("contextmenu", e => e.preventDefault());
  }
  private move(e: PointerEvent) { this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.mouse.used = performance.now(); }
  private paint() { const v = this.stickView(); if (!v) return; const s = this.stick; v.hidden = !s; if (s) { const r = this.host.getBoundingClientRect(); v.style.transform = `translate(${s.x - r.left}px,${s.y - r.top}px)`; (v.firstElementChild as HTMLElement).style.transform = `translate(${s.dx * 40}px,${s.dy * 40}px)`; } }
  press(kind: "skill" | "dodge" | "potion", n = 0) { if (kind === "skill") this.once.skill = n; else this.once[kind] = true; }
  release() { this.keys.clear(); this.held.clear(); this.mouse.down = false; this.stick = null; this.once = { skill: -1, dodge: false, potion: false }; this.paint(); }
  read(scene: Scene): Input {
    const k = (...c: string[]) => Number(c.some(x => this.keys.has(x))), input = noInput(), s = this.stick;
    const dir = screenToWorldDir(s ? s.dx : k("KeyD", "ArrowRight") - k("KeyA", "ArrowLeft"), s ? s.dy : k("KeyS", "ArrowDown") - k("KeyW", "ArrowUp")); input.x = dir.x; input.y = dir.y;
    input.attack = this.mouse.down || this.held.has("attack") || !!k("KeyJ"); input.dodge = this.once.dodge; input.potion = this.once.potion;
    // a held skill button goes on; a tap counts once
    const heldSkill = [0, 1, 2, 3].find(i => this.held.has(`skill${i}`) || this.keys.has(`Digit${i + 1}`)); input.skill = this.once.skill >= 0 ? this.once.skill : heldSkill ?? -1; this.once = { skill: -1, dodge: false, potion: false };
    if (!s && !this.held.size && performance.now() - this.mouse.used < 4000 && (this.mouse.down || input.skill >= 0)) { const r = this.host.getBoundingClientRect(); input.aim = scene.pointAt(this.mouse.x - r.left, this.mouse.y - r.top); }
    return input;
  }
}
