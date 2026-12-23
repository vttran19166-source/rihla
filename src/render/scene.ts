import "pixi.js/unsafe-eval";
import { Application, BitmapText, Container, Graphics, Sprite, Texture } from "pixi.js";
import { ACTS } from "../content/acts";
import { FOES } from "../content/foes";
import { RARITIES } from "../content/items";
import type { Area, Drop, FoeState, Game, GameEvent, Shot } from "../core/game";
import type { Prop, Thing } from "../core/map";
import { nameOf } from "../core/items";
import { artUrl, loadSheet, sheet, type Sheet } from "./art";
import { Effects } from "./fx";
import { CHUNK, Ground } from "./ground";
import { sx, sy, toWorld, TX, TY } from "./iso";
import * as S from "./shapes";

/** Pixels that a figure of size 1 stands tall. */
const TALL = 92;
interface Figure { box: Container; body: Sprite; flash: Sprite; bar: Graphics | null; label: BitmapText | null; art: Sheet; scale: number; phase: number; lean: number; squash: number; hop: number; shown: number }
const label = (text: string, color: string, size: number) => { const t = new BitmapText({ text, style: { fontFamily: "Nunito", fontWeight: "800", fontSize: 40, fill: "#ffffff", stroke: { color: "#2a1a12", width: 9 } } }); t.tint = color; t.scale.set(size / 40); t.anchor.set(0.5, 1); return t; };
/** Colours of the bits that fly off when something breaks. */
const JUICE: Record<string, string> = { foe_t0_0a: "#e8332e", foe_t0_0b: "#4a54b8", foe_t0_1a: "#ff8a2b", foe_t0_1b: "#7a3a9a", foe_t0_2a: "#ff8a2b", foe_t0_2b: "#d8b05c", foe_t0_3a: "#ffcf3f", foe_t0_stone: "#dcc08a", foe_t1_0a: "#ffe24a", foe_t1_1a: "#ff9a2b", foe_t2_0a: "#ff5fa8", foe_t2_1a: "#e3b45a", foe_t2_2a: "#9a2756", foe_t2_3a: "#b85a48", foe_t2_stone: "#c99a6a", foe_t3_0a: "#ea2f3c", foe_t3_1a: "#35a845", foe_t3_2a: "#ffcf3f", foe_t3_3a: "#3f9a4a", foe_t3_stone: "#8f9db0", foe_t4_0a: "#8a5a3c", foe_t4_1a: "#5f7f4a", foe_t4_2a: "#b0b45a", foe_t4_3a: "#ff8a2b", foe_t4_stone: "#77737f", boss0: "#3fae4a", boss1: "#ff9a2b", boss2: "#ff8a2b", boss3: "#ea2f3c", boss4: "#7a3a9a" };
const LOOK: Record<Area["look"], [string, string]> = { warn: ["#e8412e", "#ffd0a8"], sand: ["#e9b95a", "#fff0c4"], oil: ["#ff7a2c", "#ffd35c"], rain: ["#ffe14a", "#ffffff"], fire: ["#ff7a2c", "#ffd35c"] };

export class Scene {
  readonly app = new Application(); private world = new Container(); private floor = new Container(); private marks = new Graphics(); private things = new Container(); private lights = new Container(); private shade = new Sprite(Texture.WHITE); private lamp!: Texture;
  fx!: Effects; private game!: Game; private ground!: Ground; private chunks = new Map<string, Sprite>(); private figures = new Map<number, Figure>(); private hero!: Figure; private drops = new Map<Drop, { box: Container; beam: Graphics | null }>(); private shots = new Map<Shot, Container>(); private objects = new Map<Thing, { box: Container; paint: () => void }>();
  private shake = 0; private camX = 0; private camY = 0; private time = 0; private swing = 1; private act = 0; private textures = new Map<string, { t: Texture; d: S.Drawing }>(); private propViews: { s: Sprite; x: number; y: number }[] = [];
  zoom = 1; shaking = true; private icons = new Map<string, Texture>();

  async start(host: HTMLElement) {
    await this.app.init({ resizeTo: host, antialias: true, autoDensity: true, resolution: Math.min(2, window.devicePixelRatio || 1), backgroundColor: "#c78f4c", preference: "webgl", autoStart: false });
    host.prepend(this.app.canvas);
    this.fx = new Effects(); this.things.sortableChildren = true;
    this.world.addChild(this.floor, this.fx.low, this.marks, this.things, this.fx.high, this.fx.texts); this.app.stage.addChild(this.world, this.shade, this.lights);
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, light = g.createRadialGradient(128, 128, 0, 128, 128, 128); light.addColorStop(0, "rgba(255,214,140,.42)"); light.addColorStop(0.5, "rgba(255,180,90,.17)"); light.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = light; g.fillRect(0, 0, 256, 256); this.lamp = Texture.from(c);
  }
  async show(game: Game) {
    const act = ACTS[game.stage?.act ?? 0]!, boss = game.map.foes.find(f => f.boss);
    const need = new Set<string>([game.kind.id, ...act.foes.map(f => FOES[f]!.art), ...(boss ? [boss.foe] : []), "trader", ...(game.stage ? [] : ["cook", "hub-armory", "hub-team", "hub-gate"])]);
    if (act.foes.includes("blueberry")) need.add(FOES.berrylet!.art);
    await Promise.all([...need].map(loadSheet));
    this.clear(); this.game = game; this.act = game.stage?.act ?? 0;
    this.app.renderer.background.color = act.theme.deep; this.ground = new Ground(game.map, act.theme);
    this.hero = this.figure(sheet(game.kind.id), game.kind.size, false);
    for (const p of game.map.props) this.prop(p);
    for (const t of game.map.things) this.thing(t);
    this.camX = sx(game.hero.x, game.hero.y); this.camY = sy(game.hero.x, game.hero.y);
    this.shade.visible = this.night(); this.shade.tint = act.theme.night ?? "#ffffff"; this.shade.blendMode = "multiply";
  }
  private night() { return !!ACTS[this.act]!.theme.night && !!this.game.stage; }
  private clear() {
    this.fx.clear();
    for (const s of this.chunks.values()) s.destroy({ texture: true, textureSource: true }); this.chunks.clear();
    this.things.removeChildren().forEach(c => c.destroy({ children: true })); this.lights.removeChildren().forEach(c => c.destroy());
    for (const { t } of this.textures.values()) t.destroy(true); this.textures.clear();
    this.figures.clear(); this.drops.clear(); this.shots.clear(); this.objects.clear(); this.propViews = [];
  }
  private draw(key: string, make: () => S.Drawing, size = 1): Sprite {
    if (!this.textures.has(key)) { const d = make(); this.textures.set(key, { d, t: Texture.from(d.canvas) }); }
    const { t, d } = this.textures.get(key)!, s = new Sprite(t); s.anchor.set(d.ax, d.ay); s.scale.set(size / d.scale); return s;
  }
  private prop(p: Prop) {
    const t = ACTS[this.act]!.theme;
    let s: Sprite;
    if (p.type === "house" || p.type === "tent" || p.type === "gate") { const a = sheet({ house: "hub-armory", tent: "hub-team", gate: "hub-gate" }[p.type]); s = new Sprite(a.frames[0]); s.anchor.set(0.5, 0.86); s.scale.set(270 / a.tall); }
    else {
      const make = { tree: () => S.drawTree(t, p.look), rock: () => S.drawRock(t, p.look), bush: () => S.drawBush(t), stump: S.drawStump, lamp: S.drawLamp, pillar: S.drawStump }[p.type];
      s = this.draw(`${p.type}${p.look % 3}`, make, p.size); if (p.type === "tree" && p.look === 2) s.scale.x *= -1;
      if (p.type === "lamp" && this.night()) this.light(p.x, p.y, 1.1);
    }
    s.position.set(sx(p.x, p.y), sy(p.x, p.y) + 8); s.zIndex = s.y; this.things.addChild(s); this.propViews.push({ s, x: p.x, y: p.y });
  }
  private light(x: number, y: number, size: number) { const l = new Sprite(this.lamp); l.anchor.set(0.5); l.blendMode = "add"; l.scale.set(size * 2.2, size * 1.5); (l as Sprite & { at: [number, number] }).at = [x, y]; this.lights.addChild(l); return l; }
  private thing(t: Thing) {
    const box = new Container(); box.position.set(sx(t.x, t.y), sy(t.x, t.y)); box.zIndex = box.y + 1; this.things.addChild(box);
    const person = (key: string, size: number, text?: string) => { const a = sheet(key), s = new Sprite(a.frames[0]); s.anchor.set(a.ax, a.ay); s.scale.set((size * TALL) / a.tall); box.addChild(s); if (text) { const l = label(text, "#fff3cf", 17); l.y = -size * TALL - 8; box.addChild(l); } return s; };
    const paint = () => {
      box.removeChildren().forEach(c => c.destroy({ children: true }));
      if (t.type === "jar") { if (!t.used) box.addChild(this.draw("jar", S.drawJar, 0.85)); }
      else if (t.type === "chest" || t.type === "wordchest") box.addChild(this.draw(`${t.type}${t.used}`, () => S.drawChest(t.used, t.type === "wordchest"), 0.95));
      else if (t.type === "well") box.addChild(this.draw(`well${t.used}`, () => S.drawWell(t.used)));
      else if (t.type === "cage") { box.addChild(this.draw("cage0", () => S.drawCage(false))); person("trader", 1); if (!t.used) box.addChild(this.draw("cage1", () => S.drawCage(true))); }
      else if (t.type === "exit") { const open = this.game.goal.done; box.addChild(this.draw(`exit${open}`, () => S.drawExit(open))); }
      else if (t.type === "trader") person("trader", 1.05, "Trader"); else if (t.type === "cook") person("cook", 1.05, "Cook: words");
      else { const l = label({ smith: "Smithy", camp: "Hero tent", travel: "Travel" }[t.type as "smith"], "#fff3cf", 19); l.y = t.type === "travel" ? -190 : -176; l.x = t.type === "travel" ? 0 : t.type === "smith" ? 26 : -26; box.zIndex += 200; box.addChild(l); }
    };
    paint(); this.objects.set(t, { box, paint });
  }
  repaint(type?: Thing["type"]) { for (const [t, o] of this.objects) if (!type || t.type === type) o.paint(); }
  private figure(art: Sheet, size: number, foe: boolean): Figure {
    const box = new Container(), body = new Sprite(art.frames[0]), flash = new Sprite(art.frames[0]); body.anchor.set(art.ax, art.ay); flash.anchor.set(art.ax, art.ay); flash.blendMode = "add"; flash.visible = false; box.addChild(body, flash); this.things.addChild(box);
    const bar = foe ? new Graphics() : null; if (bar) { bar.y = -size * TALL - 14; box.addChild(bar); }
    return { box, body, flash, bar, label: null, art, scale: (size * TALL) / art.tall, phase: Math.random() * 6, lean: 0, squash: 0, hop: 0, shown: -1 };
  }
  /** Sets the pose. pose: 0 standing, 1 second idle, 2 wind-up, 3 strike (figures with one picture lean instead). */
  private pose(f: Figure, x: number, y: number, face: number, moving: boolean, pose: number, dt: number, o: { speed?: number; flash?: boolean; tint?: number; dizzy?: boolean; dodge?: number; spin?: number }) {
    const near = Math.min(1, dt * 16), many = f.art.frames.length > 1;
    f.phase += dt * (moving ? 11 * (o.speed ?? 1) : 2.6);
    // walking is a hop on alternating feet: the whole body tips, stretches and lands
    const step = Math.sin(f.phase), hop = moving ? Math.abs(step) * 9 : 0, breath = moving ? 0 : Math.sin(f.phase) * 0.018;
    let lean = moving ? step * 0.07 + 0.07 : 0, squash = moving ? (Math.abs(step) - 0.5) * 0.09 : breath, dx = 0;
    if (pose === 2) { lean = many ? -0.06 : -0.26; squash = -0.09; dx = -7; } else if (pose === 3) { lean = many ? 0.08 : 0.38; squash = 0.07; dx = 13; }
    if (o.dizzy) lean = Math.sin(this.time * 14) * 0.16;
    if (o.dodge) { lean = (1 - o.dodge) * Math.PI * 2; squash = -0.18; }
    f.lean += (lean - f.lean) * (o.dodge ? 1 : pose === 3 ? Math.min(1, near * 1.8) : near); f.squash += (squash - f.squash) * near; f.hop += (hop + (o.dodge ? 26 : 0) - f.hop) * Math.min(1, near * 1.5);
    const frame = many ? f.art.frames[pose === 0 ? (moving ? 0 : Math.sin(f.phase * 0.5) > 0.75 ? 1 : 0) : pose]! : f.art.frames[0]!, side = o.spin ? (Math.sin(o.spin * 22) > 0 ? 1 : -1) : face, lift = o.dodge ? 42 : 0;
    for (const s of [f.body, f.flash]) { if (s.texture !== frame) s.texture = frame; s.rotation = f.lean * side; s.scale.set(f.scale * side * (1 - f.squash * 0.8), f.scale * (1 + f.squash)); s.position.set(dx * side + Math.sin(f.lean) * side * lift, -f.hop - lift * (1 - Math.cos(f.lean)) * 0.8); }
    f.flash.visible = !!o.flash; if (o.flash) f.flash.alpha = 0.85; f.body.tint = o.tint ?? 0xffffff;
    f.box.position.set(sx(x, y), sy(x, y)); f.box.zIndex = f.box.y;
  }

  /** Draws the state of the game. alpha time dt is real time, so effects go on during a pause. */
  render(dt: number) {
    const g = this.game, h = g.hero, { width, height } = this.app.screen; this.time += dt;
    this.zoom = Math.max(0.6, Math.min(1.25, Math.min(width / 640, height / 620)));
    const z = this.zoom, hx = sx(h.x, h.y), hy = sy(h.x, h.y) - 30, follow = Math.min(1, dt * 9); this.camX += (hx - this.camX) * follow; this.camY += (hy - this.camY) * follow;
    this.shake = Math.max(0, this.shake - dt * 28); const sh = this.shaking ? this.shake : 0, ox = (Math.random() - 0.5) * sh, oy = (Math.random() - 0.5) * sh;
    this.world.scale.set(z); this.world.position.set(Math.round(width / 2 - this.camX * z + ox), Math.round(height * 0.47 - this.camY * z + oy));
    this.shade.width = width; this.shade.height = height;
    const left = this.camX - width / 2 / z - 80, right = this.camX + width / 2 / z + 80, top = this.camY - (height * 0.47) / z - 60, bottom = this.camY + (height * 0.53) / z + 200;
    this.paintGround(left + 80, right - 80, top + 60, bottom - 190);
    const seen = (x: number, y: number) => { const px = sx(x, y), py = sy(x, y); return px > left && px < right && py > top && py < bottom; };
    for (const p of this.propViews) { p.s.visible = seen(p.x, p.y); if (p.s.visible && p.s.height > 100) { const dx = Math.abs(p.s.x - hx), dy = p.s.y - hy; p.s.alpha = dx < 62 && dy > 34 && dy < 190 ? 0.45 : 1; } }
    for (const [t, o] of this.objects) { o.box.visible = seen(t.x, t.y); if (t.type === "exit") o.box.alpha = Math.abs(o.box.x - hx) < 95 && o.box.y - hy > 30 && o.box.y - hy < 215 ? 0.5 : 1; }

    const c = h.cast; this.pose(this.hero, h.x, h.y, h.face, h.moving, c ? (c.hit ? 3 : 2) : h.spin > 0 ? 3 : 0, dt, { flash: h.flash > 0.1, dodge: h.dodge > 0 ? Math.max(0.001, h.dodge / 0.32) : 0, spin: h.spin > 0 ? this.time : 0, tint: h.ward > 0 ? 0xd8c8a8 : 0xffffff });
    if (h.dead) { this.hero.body.rotation = -1.5 * h.face; this.hero.body.y = -8; }
    if (h.moving && !h.dead && Math.random() < dt * (h.dodge > 0 ? 60 : 7)) this.fx.dust(h.x, h.y, 1, "#f3e2bd", 0.4);

    for (const f of g.foes) {
      let v = this.figures.get(f.id);
      if (!v) { v = this.figure(sheet(f.boss ? f.boss.id : f.def.art), f.size, true); this.figures.set(f.id, v); }
      v.box.visible = seen(f.x, f.y); if (!v.box.visible) continue;
      this.pose(v, f.x, f.y, f.face, f.moving, f.state === "wind" ? 2 : f.state === "dash" || (f.state === "rest" && f.t > f.def.rest - 0.22 && f.def.ai !== "shoot") ? 3 : 0, dt, { speed: f.speed / 2.8, flash: f.flash > 0, dizzy: f.stun > 0, tint: f.slow > 0 ? 0xbfdcff : f.angry ? 0xffc8b4 : 0xffffff });
      if (f.state === "sleep" && !f.boss) v.body.y += Math.sin(v.phase) * 1.5;
      this.bar(v, f);
    }
    for (const [id, v] of this.figures) if (!g.foes.some(f => f.id === id)) { v.box.destroy({ children: true }); this.figures.delete(id); }
    this.paintAreas(); this.paintDrops(); this.paintShots();
    this.fx.step(dt);
    for (const l of this.lights.children) { const [x, y] = (l as unknown as { at: [number, number] }).at; l.position.set(this.world.x + sx(x, y) * z, this.world.y + (sy(x, y) - 50) * z); }
    if (this.shade.visible && !this.lights.children.some(l => l.label === "hero")) this.light(h.x, h.y, 1.7).label = "hero";
    const mine = this.lights.children.find(l => l.label === "hero") as (Sprite & { at: [number, number] }) | undefined; if (mine) mine.at = [h.x, h.y];
    this.app.render();
  }
  private bar(v: Figure, f: FoeState) {
    const part = Math.max(0, f.health / f.max), guard = f.guard > 0 ? 1 : 0, key = Math.round(part * 60) + guard * 100;
    if ((f.trait) && !v.label) { v.label = label(f.name, f.captain ? "#ffb13d" : "#8fd0ff", 17); v.label.y = -f.size * TALL - 20; v.box.addChild(v.label); }
    if (v.shown === key || f.boss) return;
    v.shown = key; const b = v.bar!, w = f.trait ? 84 : 52; b.clear(); if (part >= 1 && !f.trait) return;
    b.roundRect(-w / 2 - 3, -3, w + 6, 13, 6).fill("#2a1a12"); b.roundRect(-w / 2, 0, w, 7, 3).fill("#6b4a38"); if (part > 0) b.roundRect(-w / 2, 0, Math.max(5, w * part), 7, 3).fill(guard ? "#b9c6cf" : f.trait ? "#ff9d2e" : "#ef4a3c");
  }
  private paintGround(l: number, r: number, t: number, b: number) {
    const x0 = Math.floor(l / CHUNK), x1 = Math.floor(r / CHUNK), y0 = Math.floor(t / CHUNK), y1 = Math.floor(b / CHUNK), scale = Math.min(1.5, Math.max(1, this.zoom * this.app.renderer.resolution)); let made = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = `${x},${y}`; if (this.chunks.has(k) || (made++ > 1 && this.chunks.size > 8)) continue; const s = new Sprite(Texture.from(this.ground.draw(x, y, scale))); s.position.set(x * CHUNK, y * CHUNK); s.width = s.height = CHUNK + 0.5; this.floor.addChild(s); this.chunks.set(k, s); }
    if (this.chunks.size > 48) for (const [k, s] of this.chunks) { const [x, y] = k.split(",").map(Number) as [number, number]; if (x < x0 - 1 || x > x1 + 1 || y < y0 - 1 || y > y1 + 1) { s.destroy({ texture: true, textureSource: true }); this.chunks.delete(k); } }
  }
  /** Places where a hit will land fill up from the inside; when the colour reaches the border, it hits. */
  private paintAreas() {
    const m = this.marks; m.clear();
    for (const a of this.game.areas) {
      const [dark, light] = LOOK[a.look], k = a.wait ? Math.min(1, a.t / a.wait) : 1, active = a.life > 0 && a.t >= a.wait, fade = active ? Math.min(1, (a.wait + a.life - a.t) * 2) : 1;
      const pts = (part: number) => { const p: number[] = [], put = (x: number, y: number) => p.push(sx(x, y), sy(x, y)); if (a.shape === "cone") { put(a.x, a.y); for (let i = 0; i <= 14; i++) { const an = a.angle - a.width + (2 * a.width * i) / 14; put(a.x + Math.cos(an) * a.r * part, a.y + Math.sin(an) * a.r * part); } } else { const c = Math.cos(a.angle), s = Math.sin(a.angle), w = a.width / 2, e = a.r * part; put(a.x - s * w, a.y + c * w); put(a.x + c * e - s * w, a.y + s * e + c * w); put(a.x + c * e + s * w, a.y + s * e - c * w); put(a.x + s * w, a.y - c * w); } return p; };
      if (a.shape === "circle") {
        const w = a.r * TX * 1.414, hh = a.r * TY * 1.414, px = sx(a.x, a.y), py = sy(a.x, a.y);
        if (active) { const beat = 0.94 + Math.sin(this.time * 9 + a.x) * 0.05; m.ellipse(px, py, w * beat, hh * beat).fill({ color: dark, alpha: 0.5 * fade }); m.ellipse(px, py, w * beat * 0.68, hh * beat * 0.68).fill({ color: light, alpha: 0.42 * fade }); if (a.look === "rain") for (let i = 0; i < 9; i++) { const q = (this.time * 2.4 + i * 0.37) % 1, an = i * 2.4 + Math.floor(this.time * 2.4 + i * 0.37), d = ((i * 0.31) % 1) * 0.85, ax = px + Math.cos(an) * w * d, ay = py + Math.sin(an) * hh * d; m.moveTo(ax + (1 - q) * 40, ay - (1 - q) * 330).lineTo(ax + (1 - q) * 40 + 7, ay - (1 - q) * 330 - 46).stroke({ color: "#2a1a12", width: 9, cap: "round" }); m.moveTo(ax + (1 - q) * 40, ay - (1 - q) * 330).lineTo(ax + (1 - q) * 40 + 7, ay - (1 - q) * 330 - 46).stroke({ color: "#ffe14a", width: 4, cap: "round" }); } }
        else { m.ellipse(px, py, w, hh).fill({ color: dark, alpha: 0.24 }).stroke({ color: light, width: 3, alpha: 0.9 }); m.ellipse(px, py, w * k, hh * k).fill({ color: dark, alpha: 0.42 }); }
      } else { m.poly(pts(1)).fill({ color: dark, alpha: 0.24 }).stroke({ color: light, width: 3, alpha: 0.9, join: "round" }); m.poly(pts(k)).fill({ color: dark, alpha: 0.42 }); }
    }
    const h = this.game.hero, aim = this.game.target(this.game.kind.basic.range! + 1); m.ellipse(sx(h.x, h.y), sy(h.x, h.y), 30, 15).stroke({ color: h.ward > 0 ? "#fff0c4" : "#ffffff", width: h.ward > 0 ? 6 : 2.5, alpha: 0.65 });
    if (aim) m.ellipse(sx(aim.x, aim.y), sy(aim.x, aim.y), aim.r * 72, aim.r * 36).stroke({ color: "#ffd35c", width: 3, alpha: 0.9 });
  }
  private paintDrops() {
    for (const d of this.game.drops) {
      let v = this.drops.get(d);
      if (!v) {
        const box = new Container(); let beam: Graphics | null = null;
        if (d.kind === "item") {
          const it = d.item!, color = RARITIES[it.rarity]!.color, pic = S.drawItem(it), key = `${it.base}/${it.level}/${it.rarity === 4}`; if (!this.icons.has(key)) this.icons.set(key, Texture.from(pic.canvas));
          if (it.rarity > 0) { beam = new Graphics(); const tall = [0, 60, 130, 220, 330][it.rarity]!; for (let i = 0; i < 6; i++) beam.rect(-9 - it.rarity * 1.5, -tall * ((i + 1) / 6), 18 + it.rarity * 3, tall / 6 + 0.5).fill({ color, alpha: 0.62 * (1 - i / 6) }); for (let i = 0; i < 6; i++) beam.rect(-3, -tall * ((i + 1) / 6), 6, tall / 6 + 0.5).fill({ color: "#ffffff", alpha: 0.6 * (1 - i / 6) }); box.addChild(beam); }
          const s = new Sprite(this.icons.get(key)!); s.anchor.set(0.5, 1); s.scale.set(0.3); box.addChild(s);
          if (it.rarity > 1) { const l = label(nameOf(it), color, 16); l.y = -52; box.addChild(l); }
        } else box.addChild(this.draw(d.kind, d.kind === "gold" ? S.drawCoins : S.drawPotion, d.kind === "gold" ? 0.62 : 0.8));
        this.things.addChild(box); v = { box, beam }; this.drops.set(d, v);
      }
      const k = Math.min(1, d.t / 0.4), up = Math.sin(k * Math.PI) * 46 * (d.t < 0.4 ? 1 : 0); v.box.position.set(sx(d.x, d.y), sy(d.x, d.y) - up); v.box.zIndex = v.box.y + up; if (v.beam) v.beam.scale.x = 0.85 + Math.sin(this.time * 5 + d.x) * 0.15;
    }
    for (const [d, v] of this.drops) if (d.done || !this.game.drops.includes(d)) { v.box.destroy({ children: true }); this.drops.delete(d); }
  }
  private paintShots() {
    for (const s of this.game.shots) {
      let v = this.shots.get(s);
      if (!v) {
        const g = new Graphics(), col = s.by === "foe" ? "#ff6a4a" : "#ffe14a";
        if (s.look === "wave") { for (const [w, c] of [[1.2, "#2a1a12"], [1, "#ffd35c"], [0.62, "#ffffff"]] as const) g.poly(Array.from({ length: 18 }, (_, i) => { const a = i < 9 ? -1.25 + (i / 8) * 2.5 : 1.25 - ((i - 9) / 8) * 2.5, r = i < 9 ? 46 : 46 - 22 * w * Math.cos(a) * 1.1; return [Math.cos(a) * r - 24, Math.sin(a) * 44 * (0.92 + w * 0.08)]; }).flat()).fill(c); }
        else if (s.look === "seed") { g.circle(0, 0, 11).fill("#2a1a12"); g.circle(0, 0, 8).fill(col); g.circle(-2, -3, 3).fill("#ffe2c4"); }
        else if (s.look === "thorn") g.poly([-9, -5, 13, 0, -9, 5]).fill(s.by === "foe" ? "#c23a2a" : "#7fae4a").stroke({ color: "#2a1a12", width: 3 });
        else { const w = s.look === "heavy" ? 1.7 : 1; g.poly([-64 * w, 0, -8, -5 * w, -8, 5 * w]).fill({ color: s.look === "spear" ? "#ffb3a0" : "#fff6b0", alpha: 0.6 }); g.moveTo(-24 * w, 0).lineTo(12, 0).stroke({ color: "#2a1a12", width: 9 * w }); g.moveTo(-24 * w, 0).lineTo(12, 0).stroke({ color: s.look === "spear" ? "#a86a3a" : "#ffe14a", width: 4 * w }); g.poly([8, -9 * w, 27 * w, 0, 8, 9 * w]).fill(s.look === "spear" ? "#d5dde2" : "#ffffff").stroke({ color: "#2a1a12", width: 3 }); }
        this.things.addChild(g); v = g; this.shots.set(s, v);
      }
      v.position.set(sx(s.x, s.y), sy(s.x, s.y) - 36); v.zIndex = v.y + 36; v.rotation = Math.atan2((s.vx + s.vy) * TY, (s.vx - s.vy) * TX);
      if (s.look === "wave") v.scale.set(1.15);
    }
    for (const [s, v] of this.shots) if (s.done || !this.game.shots.includes(s)) { v.destroy(); this.shots.delete(s); }
  }

  /** Effects that belong to what just happened. Returns how long the world should hold its breath. */
  react(e: GameEvent): number {
    const h = this.game.hero;
    switch (e.k) {
      case "hit": { this.fx.number(e.x, e.y, String(e.n), e.crit ? "#ffd23f" : "#ffffff", e.crit ? 38 : 24); this.fx.burst(e.x, e.y, e.crit ? "#ffd23f" : "#ffffff", e.crit ? 1.5 : 0.9); const f = this.game.foes.find(o => o.id === e.foe); if (f) this.fx.chips(e.x, e.y, JUICE[f.boss ? f.boss.id : f.def.art] ?? "#ffffff", e.crit ? 5 : 2, 0.8); if (e.crit) this.jolt(5); return e.crit ? 0.045 : 0.018; }
      case "hurt": this.jolt(11); this.fx.number(h.x, h.y, `-${e.n}`, "#ff6a5a", 28); return 0.04;
      case "heal": this.fx.number(h.x, h.y, `+${e.n}`, "#7fe07a", 26); return 0;
      case "cast": {
        const k = e.skill; this.swing = -this.swing;
        if (k.shape === "arc") this.fx.cut(e.x, e.y, e.angle, k.range! * 1.05, k.angle!, k.color, this.swing);
        if (k.shape === "dash") this.fx.trail(e.x, e.y, h.x, h.y, k.color); if (k.shape === "leap") this.fx.dust(e.x, e.y, 6); if (k.shape === "ward") this.fx.pillar(h.x, h.y, k.color); if (k.shape === "crack") this.jolt(16); if (k.shape === "flurry") this.jolt(8);
        return k.cost > 40 ? 0.08 : 0;
      }
      case "ground": this.fx.slam(e.x, e.y, e.r, e.by === "hero" ? "#ffb45c" : "#ff7a5a", ACTS[this.act]!.theme.cliffShade); this.jolt(5 + e.r * 2.5); return 0;
      case "defeat": this.fx.chips(e.x, e.y, JUICE[e.art] ?? "#ffffff", e.big ? 34 : 11, e.big ? 1.7 : 1.15, 40 * e.size); this.fx.dust(e.x, e.y, e.big ? 12 : 5, "#fff3da", e.size); this.fx.burst(e.x, e.y, "#ffffff", 1.3 * e.size); if (e.big) this.jolt(20); return e.big ? 0.16 : 0.02;
      case "chain": this.fx.chain(e.from, e.to, e.color); return 0;
      case "guard": this.fx.number(e.x, e.y, "Guard broken!", "#cfe3ef", 22); this.fx.chips(e.x, e.y, "#b9c6cf", 12, 1.3); return 0.06;
      case "level": this.fx.pillar(h.x, h.y, "#ffd35c"); return 0;
      case "open": this.repaint(); if (e.type === "jar") this.fx.chips(e.x, e.y, "#d67a43", 9, 0.8, 20); else this.fx.sparks(e.x, e.y, e.type === "well" ? "#8fe0ff" : "#ffd35c", 18); return 0;
      case "goal": this.repaint("exit"); { const { x, y } = this.game.map.exit; this.fx.pillar(x, y, "#ffd35c"); } return 0;
      case "drop": if (e.rarity >= 3) { this.fx.pillar(e.x, e.y, RARITIES[e.rarity]!.color); if (e.rarity === 4) this.jolt(10); } return 0;
      case "potion": this.fx.sparks(h.x, h.y, "#7fe07a", 14); return 0;
      default: return 0;
    }
  }
  private jolt(n: number) { this.shake = Math.max(this.shake, n); }
  /** From a place in the window to a place in the world. */
  pointAt(px: number, py: number) { return toWorld((px - this.world.x) / this.zoom, (py + 24 - this.world.y) / this.zoom); }
  picture(key: string) { return artUrl(key); }
}
