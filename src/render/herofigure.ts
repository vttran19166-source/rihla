import { Container, Sprite, Texture } from "pixi.js";
import type { Player } from "../core/player";
import type { Look } from "../core/look";
import { partOf } from "./armor";
import { headBox, headImage, HEIGHT, helmetAt, paintHero, placeParts, still, type Move, type Placed } from "./rig";
import type { Drawing } from "./shapes";

const heads = new Map<string, Texture>(), textures = new Map<Drawing, Texture>();
const smooth = (t: Texture) => { t.source.autoGenerateMipmaps = true; return t; };
/** The hero in the world: one sprite per layer, placed by rig.ts. */
export class HeroFigure {
  /** The shape of the whole hero in one picture, for the shadow on the ground. */ readonly outline = new Sprite(); private print = Texture.EMPTY;
  readonly box = new Container(); private body = new Container(); private glow = new Container(); private turn = new Container(); private look!: Look; private at = new Map<string, Placed>(); private phase = 0; private up = false; private cast: object | null = null; private scale: number;
  constructor(look: Look, tall: number) { this.scale = tall / HEIGHT; this.turn.addChild(this.body, this.glow); this.box.addChild(this.turn); this.dress(look); this.box.once("destroyed", () => this.print.destroy(true)); }
  dress(look: Look) {
    this.look = look; const c = document.createElement("canvas"); c.width = 160; c.height = 150; const g = c.getContext("2d")!; g.translate(80, 140); paintHero(g, look, still(), 0.6);
    const was = this.print; this.outline.texture = this.print = Texture.from(c); this.outline.anchor.set(0.5, 140 / 150); this.outline.scale.set(this.scale / 0.6); if (was !== Texture.EMPTY) was.destroy(true);
  }
  /** The swing that is going on; every second one comes from below. */
  get rising() { return this.up; }
  /** The weapon shines in this colour: 0 not at all, 1 most. */
  shine = { color: "#ffffff", part: 0 }; private blade: Sprite | null = null;
  /** A place on the weapon, in pixels of the world. part: 0 the hand, 1 the tip. */
  onWeapon(part: number): { x: number; y: number } | null {
    const s = this.blade; if (!s?.visible) return null; const w = s.texture.width, h = s.texture.height, up = s.anchor.y * h, down = (1 - s.anchor.y) * h, p = this.turn.localTransform.apply(s.localTransform.apply({ x: (0.5 - s.anchor.x) * w, y: up >= down ? -up * part * 0.92 : down * part * 0.92 })); return { x: this.box.x + p.x, y: this.box.y + p.y };
  }
  private texture(p: Placed): { t: Texture; ax: number; ay: number; k: number; dx: number; dy: number } | null {
    const { hero, pieces } = this.look;
    if (p.id === "head") { const covered = !!pieces.helmet, b = headBox(hero, covered), k = `${hero}${covered}`; if (!heads.has(k)) { const c = document.createElement("canvas"); c.width = b.pw; c.height = b.ph; c.getContext("2d")!.drawImage(headImage(hero), 0, b.cut, b.pw, b.ph, 0, 0, b.pw, b.ph); heads.set(k, smooth(Texture.from(c))); } return { t: heads.get(k)!, ax: 0, ay: 0, k: b.w / b.pw, dx: b.x, dy: b.y }; }
    const d = partOf(this.look, p.id); if (!d) return null;
    if (!textures.has(d)) textures.set(d, smooth(Texture.from(d.canvas)));
    const off = p.id === "helmet" ? helmetAt(hero) : { x: 0, y: 0 }; return { t: textures.get(d)!, ax: d.ax, ay: d.ay, k: 1 / d.scale, dx: off.x, dy: off.y };
  }
  update(game: Pick<Player, "hero" | "arm">, dt: number, time: number) {
    const h = game.hero, c = h.cast;
    if (c && c !== this.cast) this.up = c.index < 0 && !this.up && game.arm.pose !== "bow";
    const bow = game.arm.id === "daggers" && !h.close;
    this.cast = c; this.phase += dt * (h.moving ? 10.5 : 2.4);
    const move: Move = { moving: h.moving && !c && h.spin <= 0, phase: this.phase, wind: c ? Math.min(1, c.t / Math.max(0.01, c.wind)) : 0, strike: c?.hit ? Math.min(1, Math.max(0.02, (c.t - c.wind) / Math.max(0.05, (c.total - c.wind) * 0.75))) : 0, up: this.up, spin: h.spin > 0, bow };
    // every layer glides to its place, so one movement flows into the next
    const near = Math.min(1, dt * (c ? 42 : 17)), hurt = h.flash > 0.1, shine = this.shine.part > 0.02 && !h.dead; let n = 0; this.blade = null;
    for (const p of placeParts(this.look.hero, move, this.look.arm)) {
      const was = this.at.get(p.id === "weaponDrawn" ? "weapon" : p.id);
      if (was) { let d = p.r - was.r; d = Math.atan2(Math.sin(d), Math.cos(d)); p.r = was.r + d * near; p.x = was.x + (p.x - was.x) * near; p.y = was.y + (p.y - was.y) * near; }
      this.at.set(p.id === "weaponDrawn" ? "weapon" : p.id, p);
      const t = this.texture(p); if (!t) continue;
      if (!this.body.children[n]) { this.body.addChild(new Sprite()); const g = new Sprite(); g.blendMode = "add"; this.glow.addChild(g); }
      const cos = Math.cos(p.r), sin = Math.sin(p.r), x = p.x + t.dx * cos - t.dy * sin, y = p.y + t.dx * sin + t.dy * cos;
      for (const s of [this.body.children[n], this.glow.children[n]] as Sprite[]) { s.texture = t.t; s.anchor.set(t.ax, t.ay); s.scale.set(t.k); s.position.set(x, y); s.rotation = p.r; s.visible = true; }
      // unhurt, only the weapon has light on it
      const arm = p.id === "weapon" || p.id === "weaponDrawn", l = this.glow.children[n] as Sprite; if (arm) this.blade = this.body.children[n] as Sprite; l.visible = hurt || (shine && (arm || p.id === "spare")); l.tint = hurt ? 0xffffff : this.shine.color; l.alpha = hurt ? 1 : this.shine.part;
      n++;
    }
    for (let i = n; i < this.body.children.length; i++) this.body.children[i]!.visible = this.glow.children[i]!.visible = false;
    this.glow.visible = hurt || shine; this.body.tint = h.ward > 0 ? 0xd8c8a8 : 0xffffff;
    const side = h.spin > 0 ? (Math.sin(time * 22) > 0 ? 1 : -1) : h.face, roll = h.dead ? -1.5 : h.dodge > 0 ? (1 - h.dodge / 0.32) * Math.PI * 2 : 0, low = h.dodge > 0 ? 0.82 : 1;
    // rolling turns around the middle of the body, lying down around the feet
    const mid = h.dodge > 0 && !h.dead ? 72 : 0; this.turn.pivot.set(0, -mid); this.turn.position.set(0, (-mid * low - (h.dodge > 0 ? 14 : h.dead ? 10 : 0)) * this.scale); this.turn.rotation = roll * side; this.turn.scale.set(this.scale * side * low, this.scale * low);
  }
}
