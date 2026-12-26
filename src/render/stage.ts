import ART from "../content/art.json";
import { ACTS, STAGES, themeOf, type Stage as MapStage, type Theme, type Weather } from "../content/acts";
import { actorOf, HIDDEN, type StoryScene } from "../content/story";
import type { Look } from "../core/look";
import { seeded } from "../core/rng";
import { readActs, readPlace, type Act } from "../core/story";
import type { Sound } from "../platform/sound";
import { artUrl } from "./art";
import { HEIGHT, paintHero, still } from "./rig";
import { JUICE, TALL } from "./scene";
import * as S from "./shapes";
import { drawProp } from "./scenery";

/** One step on the stage, in pixels of the drawings. */
const STEP = 100;
interface Figure { id: string; art: string; size: number; x: number; z: number; face: number; to: number; speed: number; hop: number; strike: number; hit: number; phase: number; hidden: boolean; rise: number; sack: boolean; hero: boolean; /** It walked out of the picture. */ gone: boolean }
interface Thing { id: string; kind: string; x: number; z: number; look: number; open: boolean; /** Seconds until a falling thing is down; below 0 it lies. */ fall: number; hidden: boolean }
interface Bit { x: number; y: number; vx: number; vy: number; r: number; t: number; life: number; color: string }
type G = CanvasRenderingContext2D;
const INK = "#2a1a12", IMAGES: Record<string, { key: string; tall: number }> = { tent: { key: "hub-team", tall: 270 }, gate: { key: "hub-gate", tall: 290 } };
const info = ART as Record<string, { n: number; w: number; h: number; ax: number; ay: number; tall: number }>;
const images = new Map<string, Promise<HTMLImageElement | null>>(), ready = new Map<string, HTMLImageElement>();
/** A picture that does not come is left out: a scene never waits for ever. */
function load(key: string) { if (!images.has(key)) images.set(key, (async () => { const i = new Image(); i.src = artUrl(key); try { await i.decode(); ready.set(key, i); return i; } catch { images.delete(key); return null; } })()); return images.get(key)!; }
const drawKey = () => S.drawing(70, 60, 8, g => { const p = new Path2D("M-20 -22 a11 11 0 1 0 0.1 0 Z M-9 -11 L26 -11 M16 -11 L16 0 M25 -11 L25 2"); g.strokeStyle = INK; g.lineWidth = 13; g.stroke(p); g.strokeStyle = "#ffcf3f"; g.lineWidth = 6; g.stroke(p); });

/** A small theatre for the scenes of the story: a sky, some ground, things, and figures from the game. */
export class Stage {
  private figures: Figure[]; private things: Thing[]; private bits: Bit[] = []; private drops: { x: number; y: number; v: number; p: number }[]; private acts: Act[] = []; private t = 0; private time = 0; private cam = 0; private want = 0; private near = 1; private shaking = 0; private lit = 0; private who = "";
  private stage: MapStage; private theme: Theme; private weather: Weather | undefined; private made = new Map<string, S.Drawing>(); private ground: HTMLCanvasElement | null = null; private size = ""; private calm = matchMedia("(prefers-reduced-motion: reduce)").matches; private river: number | null;
  onSound: (s: Sound) => void = () => {}; shakes = true;
  constructor(private canvas: HTMLCanvasElement, private scene: StoryScene, private look: Look) {
    this.stage = STAGES.find(s => s.id === scene.map)!; const camp = scene.land === "camp" || scene.land === "garden"; this.theme = themeOf(camp ? null : this.stage); this.weather = camp ? "leaves" : this.stage.mood.weather;
    const hidden = HIDDEN[scene.id] ?? [], rng = seeded(this.stage.index * 31 + scene.id.length);
    this.figures = scene.cast.map((c, i) => { const p = readPlace(c), a = actorOf(p.id); return { id: p.id, art: a.art, size: a.size, x: p.x, z: 0.5 + ((i % 3) - 1) * 0.09, face: p.x > 0 ? -1 : 1, to: p.x, speed: 0, hop: 0, strike: 0, hit: 0, phase: i * 1.7, hidden: hidden.includes(p.id), rise: 1, sack: false, hero: p.id === "hero", gone: false }; });
    this.things = scene.props.map(c => { const p = readPlace(c); return { id: p.id, kind: p.kind, x: p.x, z: p.depth, look: p.look, open: false, fall: 0, hidden: false }; });
    // whoever sits in a cage stands right in its middle
    for (const c of this.things.filter(t => t.kind === "cage")) for (const f of this.figures) if (Math.abs(f.x - c.x) < 0.01) f.z = c.z;
    this.river = scene.land === "river" ? this.things.find(t => t.kind === "bridge")?.x ?? 2.7 : null;
    // some plants and stones far away and at the sides, so no place looks empty on a wide screen
    const far = (x: number) => this.things.push({ id: "", kind: rng() < 0.6 ? "tree" : rng() < 0.6 ? "rock" : "bush", x, z: 0.02 + rng() * 0.07, look: Math.floor(rng() * 3), open: false, fall: 0, hidden: false });
    for (const x of [-5.4, -4.4, -3.4, 3.5, 4.4, 5.5]) far(x + rng() * 0.6); for (const x of [-3.2, -1.7, 1.5, 3.1]) if (rng() < 0.8 && Math.abs(x - (this.river ?? 9)) > 0.9) this.things.push({ id: "", kind: rng() < 0.5 ? "bush" : "flowers", x: x + rng() * 0.5, z: 1.02 + rng() * 0.12, look: Math.floor(rng() * 3), open: false, fall: 0, hidden: false });
    this.drops = Array.from({ length: { rain: 80, sand: 60, leaves: 12, dust: 26, mist: 5, embers: 26 }[this.weather ?? "dust"] * (this.calm ? 0.4 : 1) }, () => ({ x: rng(), y: rng(), v: 0.6 + rng() * 0.8, p: rng() * 7 }));
  }
  /** Loads what the scene needs, but waits no longer than this many seconds. */
  async load(most = 5) { const keys = new Set([`sky${ACTS[this.stage.act]!.sky}`, ...this.figures.map(f => f.art), ...this.things.map(t => IMAGES[t.kind]?.key ?? "")].filter(Boolean)); await Promise.race([Promise.all([...keys].map(load)), new Promise(r => setTimeout(r, most * 1000))]); }

  /** The next line begins. What was still to come in the last one happens at once. */
  say(who: string, acts: string | undefined) { for (const a of this.acts) this.act(a); this.acts = readActs(acts); this.t = 0; this.who = who; }
  /** Everything of this line has happened. */
  get quiet() { return !this.acts.length && this.figures.every(f => Math.abs(f.to - f.x) < 0.01); }
  private figure(id: string) { return this.figures.find(f => f.id === id); }
  private act(a: Act) {
    const f = this.figure(a.who), t = this.things.find(x => x.id === a.who), chips = (x: number, z: number, up: number, color: string, n: number) => { for (let i = 0; i < n; i++) { const k = Math.random() * 6.28, v = 60 + Math.random() * 190; this.bits.push({ x: x * STEP + (Math.random() - 0.5) * 30, y: this.floor(z) - up * (0.4 + Math.random() * 0.6), vx: Math.cos(k) * v, vy: -Math.abs(Math.sin(k)) * v * 1.3, r: 3 + Math.random() * 7, t: 0, life: 0.6 + Math.random() * 0.5, color }); } };
    switch (a.does) {
      case "walk": case "run": if (f) { f.to = a.to; f.speed = a.does === "run" ? 3.9 : 1.75; f.gone = Math.abs(a.to) > 3.5; if (a.to !== f.x) f.face = Math.sign(a.to - f.x); } break;
      case "turn": if (f) f.face *= -1; break;
      case "hop": if (f) { f.hop = 1; } break;
      case "strike": if (f) { f.strike = 0.001; this.onSound(f.hero ? "swing" : "heavy"); } break;
      case "hit": if (f) { f.hit = 1; chips(f.x, f.z, f.size * 60, JUICE[f.art] ?? "#e6d8bd", 9); this.onSound("hit"); } break;
      case "burst": if (f) { f.hidden = true; chips(f.x, f.z, f.size * TALL, JUICE[f.art] ?? "#ffffff", 26); this.onSound("squash"); } break;
      case "take": case "drop": if (f) f.sack = a.does === "take"; break;
      case "show": if (f) { f.hidden = false; f.rise = 0; chips(f.x, f.z, 20, this.theme.cliff, 18); this.onSound("open"); } if (t) t.hidden = false; break;
      case "open": if (t) { t.open = true; chips(t.x, t.z, 90, "#c08a4c", t.kind === "cage" ? 16 : 0); this.onSound("open"); } break;
      case "fall": if (t) { t.hidden = false; t.fall = 0.5; } break;
      case "shake": this.shaking = 0.45; break;
      case "flash": this.lit = 1; break;
      case "sound": this.onSound(a.who as Sound); break;
    }
  }
  /** Rocks that will fall are not there yet. */
  hideFalling() { const all = this.scene.lines.flatMap(l => readActs(l[3])); for (const t of this.things) if (all.some(a => a.does === "fall" && a.who === t.id)) t.hidden = true; }
  private floor(z: number) { return (z - 0.5) * 120; }
  private draw(key: string, make: () => S.Drawing) { if (!this.made.has(key)) this.made.set(key, make()); return this.made.get(key)!; }

  frame(dt: number) {
    this.time += dt; this.t += dt; while (this.acts[0] && this.acts[0].at <= this.t) this.act(this.acts.shift()!);
    for (const f of this.figures) {
      const d = f.to - f.x; if (Math.abs(d) > 0.01) { f.x += Math.sign(d) * Math.min(Math.abs(d), f.speed * dt); f.phase += dt * (f.speed > 2 ? 15 : 9.5); if (Math.abs(f.to - f.x) < 0.01 && Math.abs(f.x) < 3.5 && f.face * f.x > 0 && !this.figures.some(o => o !== f && !o.hidden && !o.gone && Math.abs(o.x) < 3.5 && (o.x - f.x) * f.face > 0.05)) f.face = f.x > 0 ? -1 : 1; } else f.phase += dt * 2.4;
      f.hop = Math.max(0, f.hop - dt * 2.4); f.hit = Math.max(0, f.hit - dt * 3); f.rise = Math.min(1, f.rise + dt * 3); if (f.strike) { f.strike += dt; if (f.strike > 0.95) f.strike = 0; }
    }
    for (const t of this.things) if (t.fall > 0 && (t.fall -= dt) <= 0) { t.fall = 0; this.shaking = 0.5; this.onSound("slam"); }
    this.bits = this.bits.filter(b => (b.t += dt) < b.life); for (const b of this.bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 620 * dt; } this.shaking = Math.max(0, this.shaking - dt); this.lit = Math.max(0, this.lit - dt * 2.2);
    this.paint(dt);
  }
  private paint(dt: number) {
    const c = this.canvas, k = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, size = `${w}x${h}`; if (!w || !h) return;
    if (this.size !== size) { this.size = size; c.width = Math.round(w * k); c.height = Math.round(h * k); this.ground = null; }
    const g = c.getContext("2d")!, low = h < 480, zoom = Math.min(w / 3.9, h / (low ? 4.9 : 3.9)) / STEP, base = h * (h > w ? 0.62 : low ? 0.57 : 0.68), half = w / zoom / STEP / 2;
    // the camera keeps whoever speaks in the picture, and comes a little closer; it stays with the others when the speaker leaves
    const said = this.figure(this.who), f = said?.gone ? this.figures.find(x => !x.gone && !x.hidden && Math.abs(x.x) < 3) : said; if (f) { const room = Math.max(0.2, half - 0.95), to = Math.max(-2.6, Math.min(2.6, f.x)); if (to > this.want + room) this.want = to - room; if (to < this.want - room) this.want = to + room; if (half > 3) this.want = Math.max(-0.7, Math.min(0.7, this.want)); } else this.want *= 0.98;
    this.cam += (this.want - this.cam) * (this.calm ? 1 : Math.min(1, dt * 3)); this.near += ((this.calm ? 1 : 1 + Math.min(0.05, this.t * 0.012)) - this.near) * Math.min(1, dt * 2);
    const z = zoom * this.near, shake = this.shakes && !this.calm ? this.shaking * 16 : 0; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = "high";
    const horizon = base - 78 * z; this.sky(g, w, horizon);
    g.translate(w / 2 + (Math.random() - 0.5) * shake, base + (Math.random() - 0.5) * shake); g.scale(z, z); g.translate(-this.cam * STEP, 0);
    this.land(g, Math.ceil((h - base) / z) + 30);
    const list: { z: number; run: () => void }[] = [];
    for (const t of this.things) if (!t.hidden) { if (t.kind === "cage") { list.push({ z: t.z - 0.001, run: () => this.put(g, this.draw("cage0", () => S.drawCage(false)), t.x, t.z) }); if (!t.open) list.push({ z: t.z + 0.001, run: () => this.put(g, this.draw("cage1", () => S.drawCage(true)), t.x, t.z) }); } else list.push({ z: ["puddle", "bridge"].includes(t.kind) ? -1 : t.z, run: () => this.thing(g, t) }); }
    for (const a of this.figures) if (!a.hidden && Math.abs(a.x - this.cam) < half + 1.5) list.push({ z: a.z, run: () => this.person(g, a) });
    for (const x of list.sort((a, b) => a.z - b.z)) x.run();
    for (const b of this.bits) { g.globalAlpha = Math.min(1, (b.life - b.t) * 4); g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fillStyle = b.color; g.strokeStyle = INK; g.lineWidth = 2.5; g.fill(); g.stroke(); } g.globalAlpha = 1;
    g.setTransform(k, 0, 0, k, 0, 0); this.air(g, w, h, dt);
  }
  private sky(g: G, w: number, horizon: number) {
    const i = ready.get(`sky${ACTS[this.stage.act]!.sky}`); g.fillStyle = this.theme.deep; g.fillRect(0, 0, w, horizon + 40); if (!i) return;
    const line = [0.7, 0.68, 0.7, 0.72, 0.62][this.stage.act]!, tall = Math.max((horizon + 14) / line, w * 1.12), x = (w - tall) / 2 - this.cam * 16; g.drawImage(i, x, horizon + 14 - tall * line, tall, tall);
  }
  /** Ground with a road, drawn once for a size; water moves. */
  private land(g: G, down: number) {
    const T = this.theme, W = 1700; if (!this.ground) {
      const c = (this.ground = document.createElement("canvas")); c.width = W; c.height = Math.min(1400, down + 100); const p = c.getContext("2d")!, rng = seeded(7), H = c.height; p.translate(0, 90);
      const hill = new Path2D(); hill.moveTo(0, H); for (let x = 0; x <= W; x += 20) hill.lineTo(x, -78 + Math.sin(x / 130) * 5 + Math.sin(x / 47) * 2.5); hill.lineTo(W, H); hill.closePath(); p.strokeStyle = T.cliffShade; p.lineWidth = 7; p.stroke(hill); p.fillStyle = T.floor; p.fill(hill); p.clip(hill);
      p.fillStyle = T.floor2; for (let i = 0; i < 70; i++) { p.beginPath(); p.ellipse(rng() * W, -60 + rng() * H, 20 + rng() * 60, 5 + rng() * 11, 0, 0, 7); p.fill(); }
      p.fillStyle = T.path; p.beginPath(); p.moveTo(0, -14); for (let x = 0; x <= W; x += 20) p.lineTo(x, -16 + Math.sin(x / 90) * 6); for (let x = W; x >= 0; x -= 20) p.lineTo(x, 54 + Math.sin(x / 70 + 2) * 8); p.closePath(); p.fill();
      p.strokeStyle = T.grass; p.lineWidth = 3.5; p.lineCap = "round"; for (let i = 0; i < 130; i++) { const x = rng() * W, y = rng() < 0.3 ? -66 + rng() * 40 : 66 + rng() * H, s = 5 + rng() * 6; p.beginPath(); p.moveTo(x - 5, y); p.lineTo(x - 7, y - s); p.moveTo(x, y); p.lineTo(x, y - s * 1.5); p.moveTo(x + 5, y); p.lineTo(x + 7, y - s); p.stroke(); }
      const d = p.createLinearGradient(0, 40, 0, H - 90); d.addColorStop(0, "rgba(30,18,40,0)"); d.addColorStop(1, "rgba(30,18,40,.5)"); p.fillStyle = d; p.fillRect(0, 0, W, H);
    }
    g.drawImage(this.ground, -W / 2, -90); const wave = (x: number, y: number, n: number) => { const a = Math.sin((this.calm ? 0 : this.time) * 1.6 + n) * 5; g.moveTo(x - 15, y + a * 0.2); g.quadraticCurveTo(x - 7, y - 5 + a * 0.4, x, y); g.quadraticCurveTo(x + 7, y + 5, x + 15, y); };
    if (this.scene.land === "flood") { g.fillStyle = T.water; g.beginPath(); g.moveTo(-850, -62); for (let x = -850; x <= 850; x += 25) g.lineTo(x, -14 + Math.sin(x / 60) * 7); g.lineTo(850, -62); g.closePath(); g.fill(); g.strokeStyle = T.cliffShade; g.lineWidth = 3; g.stroke(); g.strokeStyle = T.waterLight; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 34; i++) wave(-820 + i * 49, -52 + (i % 3) * 13, i); g.stroke(); }
    if (this.river !== null) { const x = this.river * STEP, H = down; g.beginPath(); g.moveTo(x - 30, -76); g.quadraticCurveTo(x - 62, 0, x - 62 - H * 0.25, H); g.lineTo(x + 62 + H * 0.25, H); g.quadraticCurveTo(x + 62, 0, x + 30, -76); g.closePath(); g.strokeStyle = T.cliffShade; g.lineWidth = 12; g.stroke(); g.fillStyle = T.water; g.fill(); g.strokeStyle = T.waterLight; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < Math.min(30, H / 18 + 5); i++) wave(x + ((i * 37) % 70) - 35, -58 + i * 20, i); g.stroke(); }
  }
  private put(g: G, d: S.Drawing, x: number, z: number, size = 1, up = 0) { const s = size * (0.86 + z * 0.28); g.drawImage(d.canvas, x * STEP - (d.canvas.width * d.ax * s) / d.scale, this.floor(z) - up - (d.canvas.height * d.ay * s) / d.scale, (d.canvas.width * s) / d.scale, (d.canvas.height * s) / d.scale); }
  private shadow(g: G, x: number, z: number, r: number) { g.fillStyle = "rgba(30,18,40,.26)"; g.beginPath(); g.ellipse(x * STEP, this.floor(z) + 2, r, r * 0.26, 0, 0, 7); g.fill(); }
  private thing(g: G, t: Thing) {
    const T = this.theme, y = this.floor(t.z), image = IMAGES[t.kind];
    if (image) { const i = ready.get(image.key); if (!i) return; const h = image.tall * 0.8, w = (h * i.width) / i.height; g.drawImage(i, t.x * STEP - w / 2, y - h * 0.9, w, h); return; }
    if (t.kind === "puddle") { const c = JUICE[ACTS[this.stage.act]!.boss]!; for (const [dx, dy, r] of [[0, 0, 54], [-46, 8, 22], [44, -7, 26]] as const) { g.beginPath(); g.ellipse(t.x * STEP + dx, y + dy, r, r * 0.3, 0, 0, 7); g.fillStyle = c; g.fill(); } g.fillStyle = "rgba(255,255,255,.4)"; g.beginPath(); g.ellipse(t.x * STEP - 14, y - 5, 16, 3.5, -0.1, 0, 7); g.fill(); return; }
    if (t.kind === "bridge") { const x = t.x * STEP; for (let i = -4; i <= 4; i++) { if (!t.look && Math.abs(i) < 2) continue; const px = x + i * 22, dy = !t.look && Math.abs(i) === 2 ? 9 : 0; g.save(); g.translate(px, y + dy); g.rotate(dy ? i * 0.12 : 0); g.fillStyle = i % 2 ? "#b57a42" : "#c48a50"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(-9, -26); g.lineTo(9, -26); g.lineTo(11, 26); g.lineTo(-11, 26); g.closePath(); g.fill(); g.stroke(); g.restore(); } for (const s of [-1, 1]) for (const e of [-30, 27]) { g.fillStyle = "#8a5730"; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.rect(x + s * 98 - 6, y + e - 34, 12, 38); g.fill(); g.stroke(); } return; }
    if (t.kind === "garden") { this.put(g, this.draw(`garden${t.open}`, () => S.drawExit(t.open)), t.x, t.z, 1.55); return; }
    const up = t.fall > 0 ? (t.fall / 0.5) ** 2 * 420 : 0; if (S.SHADOWS[t.kind]) this.shadow(g, t.x, t.z, S.SHADOWS[t.kind]! * 1.05); if (t.kind === "key") { const glow = 0.5 + Math.sin(this.time * 4) * 0.2; g.fillStyle = `rgba(255,236,150,${glow})`; g.beginPath(); g.ellipse(t.x * STEP, y - 6, 42, 18, 0, 0, 7); g.fill(); }
    const make = ({ sign: () => S.drawSign(false, ""), key: drawKey } as Record<string, () => S.Drawing>)[t.kind] ?? (() => drawProp(t.kind, T, t.look)); this.put(g, this.draw(`${t.kind}${t.look}`, make), t.x, t.z, t.kind === "tree" ? 1.35 : t.kind === "hut" || t.kind === "tower" ? 0.95 : 1, up);
  }
  private person(g: G, a: Figure) {
    const moving = Math.abs(a.to - a.x) > 0.01, talk = this.who === a.id && !moving, y = this.floor(a.z), hop = Math.sin(a.hop * Math.PI) * 26 + (moving && !a.hero ? Math.abs(Math.sin(a.phase)) * 7 : 0), tall = a.size * TALL * 1.12, strike = a.strike;
    this.shadow(g, a.x, a.z, 20 + a.size * 18); g.save(); if (a.rise < 1) { g.beginPath(); g.rect(-9e3, -9e3, 18e3, 9e3 + y + 6); g.clip(); }
    g.translate(a.x * STEP - a.face * a.hit * 14, y - hop + (1 - a.rise) * tall); g.scale(a.face, 1);
    if (a.sack) this.put(g, this.draw("sack", S.drawSack), -0.24, 0.5, 0.75, tall * 0.28);
    if (a.hero) { const m = still(a.phase); m.moving = moving; m.phase = moving ? a.phase * 1.05 : a.phase; if (strike) { m.wind = Math.min(1, strike / 0.28); m.strike = strike > 0.28 ? Math.min(1, (strike - 0.28) / 0.4) : 0; } paintHero(g, this.look, m, tall / HEIGHT * 1.12); }
    else {
      const i = ready.get(a.art), d = info[a.art]; if (i && d) {
        const many = d.n > 1, pose = !many ? 0 : strike ? (strike < 0.3 ? 2 : 3) : moving ? Math.floor(a.phase / Math.PI) % 2 : 0, k = tall / d.tall, wobble = talk ? Math.sin(this.time * 9) * 0.022 : Math.sin(a.phase) * 0.012, lean = (moving ? 0.07 : 0) + (!many && strike ? (strike < 0.3 ? -0.22 * (strike / 0.3) : 0.26 * (1 - (strike - 0.3) / 0.65)) : 0) - a.hit * 0.2;
        g.rotate(lean); g.scale(1 - wobble, 1 + wobble); g.drawImage(i, pose * d.w, 0, d.w, d.h, -d.w * d.ax * k, -d.h * d.ay * k, d.w * k, d.h * k);
      }
    }
    g.restore();
  }
  /** Weather, the light of the hour, darker edges and lightning. */
  private air(g: G, w: number, h: number, dt: number) {
    const light = this.theme.night ?? (this.scene.land ? undefined : this.stage.mood.light), k = this.weather; if (light) { g.globalCompositeOperation = "multiply"; g.fillStyle = light; g.globalAlpha = 0.6; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    const vx = { rain: -0.12, sand: 0.75, leaves: 0.05, mist: 0.015, embers: 0.015, dust: 0.03 }[k ?? "dust"], vy = { rain: 1.5, sand: 0.12, leaves: 0.07, mist: 0, embers: -0.09, dust: 0.01 }[k ?? "dust"];
    if (k) for (const d of this.drops) {
      d.x = (d.x + vx * d.v * dt + 1) % 1; d.y = (d.y + vy * d.v * dt + 1) % 1; const x = d.x * (w + 120) - 60, y = d.y * (h + 60) - 30;
      if (k === "rain") { g.strokeStyle = "rgba(216,236,255,.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 24 * d.v); g.stroke(); }
      else if (k === "sand") { g.fillStyle = "rgba(255,226,166,.6)"; g.fillRect(x, y, 26 * d.v, 2.5); }
      else if (k === "mist") { const r = 170 * d.v, m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, "rgba(255,255,255,.2)"); m.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); }
      else { g.save(); g.translate(x + Math.sin(this.time * 1.7 + d.p) * 14, y); if (k === "leaves") { g.rotate(this.time * d.v + d.p); g.fillStyle = this.theme.leaf; g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, 7); g.fill(); } else { g.fillStyle = k === "embers" ? "#ffa040" : "rgba(255,240,204,.6)"; g.beginPath(); g.arc(0, 0, 1.4 + d.v, 0, 7); g.fill(); } g.restore(); }
    }
    const e = g.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.4, w / 2, h * 0.45, Math.max(w, h) * 0.75); e.addColorStop(0, "rgba(22,12,40,0)"); e.addColorStop(1, "rgba(22,12,40,.5)"); g.fillStyle = e; g.fillRect(0, 0, w, h);
    if (this.lit > 0 && !this.calm) { g.fillStyle = `rgba(240,248,255,${this.lit * 0.6})`; g.fillRect(0, 0, w, h); }
  }
}
