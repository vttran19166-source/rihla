import { BitmapText, Container, Graphics, Sprite, Text, Texture } from "pixi.js";
import { TOOL } from "../content/gadgets";
import { drawing } from "./shapes";
import { sx, sy, TX, TY } from "./iso";
import { placeFor, type Box } from "./lanes";
import { markTextures, type Mark } from "./marks";

interface Live { t: number; life: number; step: (k: number, dt: number) => void; end: () => void }
const ease = (k: number) => 1 - (1 - k) ** 3;

/** All short-lived effects: cuts, shock waves, chips, dust and numbers. Flat shapes in a few shades. */
export class Effects {
  readonly low = new Container(); readonly high = new Container(); readonly texts = new Container();
  private live: Live[] = []; private spare: Sprite[] = []; private spareText: BitmapText[] = []; private dot: Texture; private chip: Texture; private puff: Texture; private star: Texture; private halo: Texture; private beam: Texture;
  /** The shapes of marks.ts, all in one picture. */ readonly marks = markTextures();
  constructor() {
    const tex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => Texture.from(drawing(w, h, 0, g => { g.translate(0, -h / 2); paint(g); }, 2).canvas);
    const soft = (g: CanvasRenderingContext2D, r: number, stops: [number, number][]) => { const l = g.createRadialGradient(0, 0, 0, 0, 0, r); for (const [k, a] of stops) l.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2); };
    this.dot = tex(48, 48, g => { soft(g, 24, [[0, 0.5], [0.5, 0.18], [1, 0]]); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); });
    this.halo = tex(128, 128, g => soft(g, 64, [[0, 0.8], [0.25, 0.45], [0.6, 0.12], [1, 0]]));
    this.beam = tex(64, 256, g => { const l = g.createLinearGradient(-32, 0, 32, 0); for (const [k, a] of [[0, 0], [0.25, 0.35], [0.42, 0.9], [0.5, 1], [0.58, 0.9], [0.75, 0.35], [1, 0]] as const) l.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = l; g.fillRect(-32, -128, 64, 256); g.globalCompositeOperation = "destination-in"; const u = g.createLinearGradient(0, -128, 0, 128); u.addColorStop(0, "rgba(0,0,0,0)"); u.addColorStop(0.55, "rgba(0,0,0,.6)"); u.addColorStop(1, "#000"); g.fillStyle = u; g.fillRect(-32, -128, 64, 256); });
    this.chip = tex(24, 24, g => { g.fillStyle = "#fff"; g.strokeStyle = "#2a1a12"; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, 5); g.lineTo(-3, -8); g.lineTo(8, -4); g.lineTo(5, 7); g.closePath(); g.stroke(); g.fill(); });
    this.puff = tex(60, 60, g => { g.fillStyle = "#fff"; for (const [x, y, r] of [[-10, 4, 14], [9, 6, 13], [0, -8, 15]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalCompositeOperation = "source-atop"; const l = g.createLinearGradient(-8, -20, 8, 22); l.addColorStop(0.35, "rgba(96,64,80,0)"); l.addColorStop(1, "rgba(96,64,80,.38)"); g.fillStyle = l; g.fillRect(-30, -30, 60, 60); });
    this.star = tex(80, 80, g => { g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 9 : i % 4 ? 22 : 37; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
  }
  step(dt: number) { for (const l of this.live) { l.t += dt; l.step(Math.min(1, l.t / l.life), dt); if (l.t >= l.life) l.end(); } this.live = this.live.filter(l => l.t < l.life); }
  clear() { for (const l of this.live) l.end(); this.live = []; this.taken.clear(); this.tallies.clear(); }
  private add(life: number, step: Live["step"], end: () => void) { this.live.push({ t: 0, life, step, end }); step(0, 0); }
  private sprite(texture: Texture, color: number | string, layer: Container) { const s = this.spare.pop() ?? new Sprite(); s.texture = texture; s.anchor.set(0.5); s.tint = color; s.alpha = 1; s.rotation = 0; s.scale.set(0.5); s.blendMode = "normal"; layer.addChild(s); return s; }
  private drop(s: Sprite) { s.removeFromParent(); if (this.spare.length < 300) this.spare.push(s); }
  private graphic(layer: Container, life: number, draw: (g: Graphics, k: number) => void) { const g = new Graphics(); layer.addChild(g); this.add(life, k => { g.clear(); draw(g, k); }, () => g.destroy()); return g; }

  /** Letters are this much larger, when the world is shown smaller. */
  letters = 1;
  figures(text: string) { return new BitmapText({ text, style: { fontFamily: "Lalezar", fontSize: 44, fill: "#ffffff", stroke: { color: "#2a1a12", width: 9 } } }); }
  /** While a leader is awake every text gets its own place, below this line in pixels of the world. */ ceiling: number | null = null;
  private taken = new Set<Box>(); private tallies = new Map<string, { sum: number; add: (n: number, color: string, size: number) => void }>();
  /** A place for a text of this size, or null when a minor one has to be left out. The place is free again when the text is gone. */
  private place(x: number, y: number, w: number, h: number, minor: boolean): Box | null { if (this.ceiling === null) return { x, y, w, h }; const b = placeFor({ x, y, w, h }, [...this.taken], this.ceiling, minor); if (b) this.taken.add(b); return b; }
  private digits(text: string, color: string, size: number) { const t = this.spareText.pop() ?? this.figures(""); t.text = text; t.tint = color; t.anchor.set(0.5); t.alpha = 1; t.scale.set(size / 44); return t; }
  /** minor: may be left out in the fight with a leader when there is too much to read. */
  number(x: number, y: number, text: string, color: string, size = 24, minor = false) {
    if (this.live.length > 420) return; size *= this.letters;
    const t = this.digits(text, color, size), tidy = this.ceiling !== null, side = tidy ? 0 : (Math.random() - 0.5) * 40, b = this.place(sx(x, y) + (tidy ? 0 : (Math.random() - 0.5) * 46), sy(x, y) - 74 - 46, t.width, t.height * 0.8, minor); if (!b) { this.spareText.push(t); return; } this.texts.addChild(t);
    this.add(0.75, k => { t.position.set(b.x + side * k, b.y + 46 * (1 - ease(k)) * (tidy ? 0.4 : 1)); t.scale.set((size / 44) * (k < 0.15 ? 0.6 + (k / 0.15) * 0.7 : 1.3 - 0.3 * Math.min(1, (k - 0.15) * 5))); t.alpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1; }, () => { t.removeFromParent(); this.spareText.push(t); this.taken.delete(b); });
  }
  /** Many small amounts that belong together, as one number that grows with every hit and stays readable. at: where it belongs now, in pixels of the world. It ends when nothing was added for a moment. */
  tally(key: string, at: () => { x: number; y: number }, n: number, sign: string, color: string, size: number) {
    const on = this.tallies.get(key); if (on) { on.add(n, color, size); return; }
    const grown = (v: number) => size * this.letters * (1 + Math.min(0.5, Math.log10(Math.max(1, v)) * 0.1)), t = this.digits(`${sign}${n}`, color, grown(n)), p = at(), b = this.place(p.x, p.y, t.width * 1.4, t.height * 0.9, false)!, dx = b.x - p.x, dy = b.y - p.y; let pop = 0, still = 0, age = 0; this.texts.addChild(t);
    const l: Live = { t: 0, life: 1, end: () => { t.removeFromParent(); this.spareText.push(t); this.taken.delete(b); if (this.tallies.get(key) === own) this.tallies.delete(key); }, step: (_, dt) => {
      pop += dt; still += dt; age += dt; const q = at(), out = Math.max(0, still - 0.5) / 0.25; l.t = 0; if (out >= 1) { l.t = l.life; return; } if (out > 0 && this.tallies.get(key) === own) this.tallies.delete(key);
      b.x = q.x + dx; b.y = Math.max(q.y + dy, (this.ceiling ?? -Infinity) + b.h / 2); t.position.set(b.x, b.y); t.alpha = 1 - out; t.scale.set((grown(own.sum) / 44) * (pop < 0.12 ? 1.35 - (pop / 0.12) * 0.35 : 1));
    } };
    const own = { sum: n, add: (m: number, c: string, s: number) => { own.sum += m; t.text = `${sign}${own.sum}`; t.tint = c; size = Math.max(size, s); pop = still = 0; b.w = (t.width / t.scale.x) * (grown(own.sum) / 44) * 1.1; if (age > 3) { this.tallies.delete(key); still = 0.5; } } };
    this.tallies.set(key, own); this.live.push(l); l.step(0, 0);
  }
  chips(x: number, y: number, color: string | number, n: number, power = 1, up = 50) {
    for (let i = 0; i < n && this.live.length < 380; i++) {
      const s = this.sprite(this.chip, color, this.high), a = Math.random() * 7, v = (60 + Math.random() * 130) * power, size = 0.3 + Math.random() * 0.45; let px = sx(x, y), py = sy(x, y) - up, vy = -120 * power - Math.random() * 130; const floor = sy(x, y) + (Math.random() - 0.3) * 30, spin = (Math.random() - 0.5) * 20;
      this.add(0.5 + Math.random() * 0.35, (k, dt) => { vy += 780 * dt; px += Math.cos(a) * v * dt; py = Math.min(floor, py + vy * dt); s.position.set(px, py); s.rotation += spin * dt; s.scale.set(size * (k > 0.7 ? (1 - k) / 0.3 : 1)); }, () => this.drop(s));
    }
  }
  dust(x: number, y: number, n: number, color: string | number = "#f3e2bd", wide = 1) {
    for (let i = 0; i < n && this.live.length < 380; i++) { const s = this.sprite(this.puff, color, this.low), a = (i / n) * 7 + Math.random(), size = 0.28 + Math.random() * 0.3, px = sx(x, y), py = sy(x, y); this.add(0.45 + Math.random() * 0.25, k => { const d = ease(k) * 46 * wide; s.position.set(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.5 - 6 - k * 14); s.scale.set(size * (0.6 + k * 0.7) * (k > 0.5 ? 2 - 2 * k : 1)); s.alpha = 0.9; }, () => this.drop(s)); }
  }
  /** Light that flares up and is gone, on the ground or in the air. */
  glow(x: number, y: number, color: string | number, size = 1, up = 40, life = 0.28, layer = this.high) { if (this.live.length > 380) return; const s = this.sprite(this.halo, color, layer), flat = layer === this.low ? 0.5 : 1; s.blendMode = "add"; s.position.set(sx(x, y), sy(x, y) - up); this.add(life, k => { const q = size * (0.55 + ease(k) * 0.6); s.scale.set(q, q * flat); s.alpha = 0.8 * (1 - k); }, () => this.drop(s)); }
  /** A column of soft light over a thing that lies on the ground. */
  column(color: string, tall: number, wide: number) { const s = new Sprite(this.beam); s.anchor.set(0.5, 1); s.tint = color; s.scale.set(wide / 64, tall / 256); return s; }
  /** Its light on the ground. */
  pool(color: string, wide: number) { const s = new Sprite(this.halo); s.anchor.set(0.5); s.tint = color; s.blendMode = "add"; s.alpha = 0.4; s.scale.set(wide / 128, wide / 256); return s; }
  /** What it needs, so that it is on the graphics card before the first fight. */
  get textures() { return [this.dot, this.chip, this.puff, this.star, this.halo, this.beam, this.marks.source]; }
  burst(x: number, y: number, color: string | number, size = 1, up = 46) { if (size > 1.2) this.glow(x, y, color, size * 0.8, up, 0.22); const s = this.sprite(this.star, color, this.high), turn = Math.random() * 3; s.position.set(sx(x, y), sy(x, y) - up); this.add(0.14, k => { s.rotation = turn + k; s.scale.set(size * (0.35 + k * 0.45)); s.alpha = 1 - k * k; }, () => this.drop(s)); }
  sparks(x: number, y: number, color: string | number, n: number, rise = 90) { for (let i = 0; i < n; i++) { const s = this.sprite(this.dot, color, this.high), ox = (Math.random() - 0.5) * 60, wait = Math.random() * 0.3; s.blendMode = "add"; this.add(0.9 + wait, k => { s.position.set(sx(x, y) + ox + Math.sin(k * 6 + ox) * 6, sy(x, y) - 10 - rise * k); s.scale.set(0.34 * (1 - k)); }, () => this.drop(s)); } }

  /** Small bits of one shape that jump up from a place and fall. fall: how fast; below zero they rise. */
  spray(kind: Mark, x: number, y: number, color: string, n: number, up = 40, fall = 420) { for (let i = 0; i < n; i++) this.bit(kind, sx(x, y) + (Math.random() - 0.5) * 34, sy(x, y) - up + (Math.random() - 0.5) * 20, color, (Math.random() - 0.5) * 190, fall > 0 ? -60 - Math.random() * 110 : -20, fall, 0.5 + Math.random() * 0.3); }
  /** One bit, from a point in pixels of the world. */
  bit(kind: Mark, px: number, py: number, color: string, vx: number, vy: number, fall: number, life: number, size = 0.4) {
    if (this.live.length > 300) return; const s = this.sprite(this.marks.all[kind], color, this.high), flat = kind === "streak" || kind === "wave", spin = flat ? 0 : (Math.random() - 0.5) * 7; s.rotation = flat ? Math.atan2(vy, vx) : 0;
    this.add(life, (k, dt) => { vy += fall * dt; px += vx * dt; py += vy * dt; s.position.set(px, py); s.rotation += spin * dt; s.scale.set(size * (k > 0.6 ? (1 - k) / 0.4 : Math.min(1, 0.6 + k * 3))); }, () => this.drop(s));
  }
  private flying = 0;
  /** A bit that flies in an arc to somebody who may walk on. to: where that is now, in pixels of the world. then: when it arrives. */
  fly(kind: Mark, x: number, y: number, color: string, to: () => { x: number; y: number }, then?: () => void, wait = 0) {
    if (this.flying > 22 || this.live.length > 340) return; this.flying++; const s = this.sprite(this.marks.all[kind], color, this.high), ax = sx(x, y) + (Math.random() - 0.5) * 26, ay = sy(x, y) - 44, side = (Math.random() - 0.5) * 110, life = 0.42 + wait; let was = { x: ax, y: ay };
    this.add(life, k => { const q = Math.max(0, (k * life - wait) / 0.42), e = q * q, b = to(), arc = Math.sin(q * Math.PI), nx = ax + (b.x - ax) * e + side * arc, ny = ay + (b.y - ay) * e - 46 * arc; s.visible = q > 0; s.position.set(nx, ny); if (q > 0.02) s.rotation = Math.atan2(ny - was.y, nx - was.x) - Math.PI / 2; was = { x: nx, y: ny }; s.scale.set(0.46 - q * 0.12); }, () => { this.flying--; s.visible = true; this.drop(s); then?.(); });
  }

  /** Words in Arabic letters need real text, because the letters join. */
  word(x: number, y: number, text: string, color: string, size = 30, up = 120, minor = false) {
    size *= this.letters;
    const t = new Text({ text, style: { fontFamily: /[a-z]/i.test(text) ? "Lalezar" : "'Noto Naskh Arabic', serif", fontWeight: /[a-z]/i.test(text) ? "400" : "700", fontSize: size * 2, fill: color, stroke: { color: "#2a1a12", width: 14, join: "round" }, padding: 16 } }); t.anchor.set(0.5); const b = this.place(sx(x, y), sy(x, y) - up - 34, t.width / 2, t.height * 0.36, minor); if (!b) { t.destroy(); return; } this.texts.addChild(t);
    this.add(1.15, k => { t.position.set(b.x, b.y + 34 * (1 - ease(k)) * (this.ceiling === null ? 1 : 0.4)); t.scale.set(0.5 * (k < 0.12 ? 0.5 + (k / 0.12) * 0.65 : 1.15 - 0.15 * Math.min(1, (k - 0.12) * 8))); t.alpha = k > 0.75 ? (1 - k) * 4 : 1; }, () => { t.destroy(); this.taken.delete(b); });
  }
  /** A thrust: a long, narrow point that shoots forward. */
  thrust(x: number, y: number, angle: number, range: number, width: number, color: string, dark: string) {
    const c = Math.cos(angle), s = Math.sin(angle), at = (d: number, w: number) => [sx(x + c * d - s * w, y + s * d + c * w), sy(x + c * d - s * w, y + s * d + c * w) - 36] as const;
    this.graphic(this.high, 0.22, (g, k) => { const tip = range * 1.06 * ease(Math.min(1, k * 2.4)), tail = tip * Math.max(0.12, k * 1.05 - 0.05), a = 1 - k * k; for (const [w, col, al] of [[1.35, "#2a1a12", 0.5], [1, color, 1], [0.4, "#ffffff", 1]] as const) { const half = width * 0.42 * w * (1 - k * 0.7); g.poly([...at(tail, 0), ...at(tail + (tip - tail) * 0.62, half), ...at(tip, 0), ...at(tail + (tip - tail) * 0.62, -half)]).fill({ color: col, alpha: a * al }); } });
    this.graphic(this.high, 0.3, (g, k) => { const [px, py] = at(range * 0.8, 0), r = 8 + 26 * ease(k); g.ellipse(px, py, r * 0.55, r).stroke({ color: dark, width: 6 * (1 - k), alpha: 0.8 * (1 - k) }); });
  }
  /** A net that opens over a place. */
  net(x: number, y: number, r: number, color: string) {
    this.graphic(this.high, 0.5, (g, k) => {
      const o = r * ease(Math.min(1, k * 3)), up = 70 * (1 - Math.min(1, k * 2.6)), a = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1, at = (q: number, d: number) => [sx(x + Math.cos(q) * d, y + Math.sin(q) * d), sy(x + Math.cos(q) * d, y + Math.sin(q) * d) - up - 10] as const;
      for (const [w, c] of [[8, "#2a1a12"], [3.5, color]] as const) { for (let i = 0; i < 10; i++) { const q = (i / 10) * Math.PI * 2; g.moveTo(...at(q, 0)).lineTo(...at(q, o)); } for (const d of [0.35, 0.68, 1]) for (let i = 0; i <= 10; i++) { const p = at((i / 10) * Math.PI * 2, o * d); if (i) g.lineTo(...p); else g.moveTo(...p); } g.stroke({ color: c, width: w, alpha: a, join: "round" }); }
    });
  }
  /** The ball on its chain: flies out to a place and back. from: height of the hand. around: swings in a circle instead. */
  ball(x: number, y: number, angle: number, range: number, color: string, around = false) {
    this.graphic(this.high, around ? 0.34 : 0.3, (g, k) => {
      const out = around ? 1 : k < 0.35 ? ease(k / 0.35) : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, a = around ? angle - Math.PI + k * Math.PI * 2 : angle, d = range * out, hx = sx(x, y), hy = sy(x, y) - 62, bx = sx(x + Math.cos(a) * d, y + Math.sin(a) * d), by = sy(x + Math.cos(a) * d, y + Math.sin(a) * d) - 18 - (around ? 14 : k < 0.35 ? 60 * (1 - k / 0.35) : 0);
      const n = Math.max(2, Math.round(Math.hypot(bx - hx, by - hy) / 15)); for (const [w, c] of [[8, "#2a1a12"], [3.5, "#d5dade"]] as const) for (let i = 1; i < n; i++) g.ellipse(hx + ((bx - hx) * i) / n, hy + ((by - hy) * i) / n, 6, 5).stroke({ color: c, width: w });
      for (let i = 0; i < 8; i++) { const q = (i / 8) * Math.PI * 2 + k * 5; g.poly([bx + Math.cos(q - 0.3) * 17, by + Math.sin(q - 0.3) * 17, bx + Math.cos(q) * 33, by + Math.sin(q) * 33, bx + Math.cos(q + 0.3) * 17, by + Math.sin(q + 0.3) * 17]).fill(color).stroke({ color: "#2a1a12", width: 3.5, join: "round" }); }
      g.circle(bx, by, 23).fill("#2a1a12"); g.circle(bx, by, 19).fill("#77747f"); g.circle(bx - 5, by - 6, 6).fill("#c9c7d2");
    });
  }
  /** A rocket flies to a place in an arc and bursts in colours; smaller sparks burst around it, where and when the gadget hits. */
  firework(x: number, y: number, tx: number, ty: number) {
    const ax = sx(x, y), ay = sy(x, y) - 40, bx = sx(tx, ty), by = sy(tx, ty) - 40, at = (k: number) => [ax + (bx - ax) * k, ay + (by - ay) * k - Math.sin(k * Math.PI) * 190] as const;
    this.graphic(this.high, 0.55, (g, k) => {
      for (let i = 8; i > 0; i--) { const q = k - i * 0.035; if (q < 0) continue; const [px, py] = at(q); g.circle(px, py, 11 - i).fill({ color: i < 4 ? "#ffd35c" : "#ff7a2c", alpha: 1 - i / 9 }); }
      const [px, py] = at(k), [qx, qy] = at(Math.min(1, k + 0.03)), a = k > 0.95 ? Math.PI / 2 : Math.atan2(qy - py, qx - px), c = Math.cos(a), s = Math.sin(a), p = (l: number, w: number) => [px + c * l - s * w, py + s * l + c * w];
      g.poly([...p(-16, -8), ...p(12, -8), ...p(28, 0), ...p(12, 8), ...p(-16, 8)]).fill("#d9488f").stroke({ color: "#2a1a12", width: 5, join: "round" }); g.poly([...p(12, -8), ...p(28, 0), ...p(12, 8)]).fill("#ffe14a");
    });
    this.blossom(tx, ty, 0.55, 150, "#d9488f"); const colors = ["#ffe14a", "#5fc9ef", "#8fd66f", "#ff8a2b", "#c9a6ff", "#ff6a8a"];
    for (let i = 0; i < TOOL.sparks; i++) { const a = (i / TOOL.sparks) * Math.PI * 2; this.blossom(tx + Math.cos(a) * TOOL.sparkFar, ty + Math.sin(a) * TOOL.sparkFar, 0.8 + i * 0.09, 74, colors[i % colors.length]!); }
  }
  /** Coloured rays that open like a flower and sink. wait: seconds until it bursts. */
  private blossom(x: number, y: number, wait: number, wide: number, color: string) {
    const n = wide > 100 ? 16 : 10, turn = Math.random() * 3, px = sx(x, y), py = sy(x, y) - 50, life = wait + 0.6;
    this.graphic(this.high, life, (g, k) => {
      const q = (k * life - wait) / 0.6; if (q < 0) return; const out = ease(q), fall = q * q * 36, fade = 1 - q * q;
      if (q < 0.25) g.circle(px, py, wide * 0.4 * (1 - q * 3)).fill({ color: "#ffffff", alpha: 0.9 });
      for (let i = 0; i < n; i++) { const a = turn + (i / n) * Math.PI * 2, d = wide * out * (i % 2 ? 1 : 0.68), c = Math.cos(a), s = Math.sin(a) * 0.8, tail = Math.max(0, d - wide * 0.34 * (1 - q)); for (const [w, col] of [[14, "#2a1a12"], [8, i % 2 ? color : "#fff3cf"]] as const) g.moveTo(px + c * tail, py + s * tail + fall).lineTo(px + c * d, py + s * d + fall).stroke({ color: col, width: w * (1 - q * 0.6), alpha: fade, cap: "round" }); g.circle(px + c * d, py + s * d + fall, 6 * (1 - q * 0.5)).fill({ color: i % 2 ? color : "#ffffff", alpha: fade }); }
    });
  }
  /** Bits that belong to the metal of a weapon: water, sand, light, stone, sparks, thunder, shards. */
  metal(kind: string, x: number, y: number, color: string, dark: string, n: number) {
    if (kind === "sand") this.dust(x, y, n, color, 0.9); else if (kind === "stone") this.chips(x, y, dark, n, 0.9, 20); else if (kind === "shards") { this.chips(x, y, color, n, 0.8, 40); } else if (kind === "steel") this.sparks(x, y, color, Math.ceil(n / 2), 40);
    else if (kind === "water") for (let i = 0; i < n && this.live.length < 380; i++) { const s = this.sprite(this.dot, i % 3 ? color : "#ffffff", this.high), a = Math.random() * 7, v = 50 + Math.random() * 90, px = sx(x, y), py = sy(x, y) - 34; this.add(0.5, k => { s.position.set(px + Math.cos(a) * v * k, py + Math.sin(a) * v * 0.4 * k - 70 * k + 130 * k * k); s.scale.set(0.5 * (1 - k * 0.7)); }, () => this.drop(s)); }
    else if (kind === "mirror") for (let i = 0; i < Math.ceil(n / 3); i++) this.burst(x + (Math.random() - 0.5) * 1.2, y + (Math.random() - 0.5) * 1.2, "#ffffff", 0.7 + Math.random() * 0.5);
    else for (let i = 0; i < Math.ceil(n / 3); i++) { const a = Math.random() * 7, d = 0.5 + Math.random() * 0.8; this.chain({ x, y }, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }, color); }
  }
  /** A cut: a crescent on the ground plane in three shades that sweeps past and thins out. thin: how far inside the edge it begins; the heavier the weapon, the less. */
  cut(x: number, y: number, angle: number, range: number, wide: number, color: string, way: number, thin = 0.46, life = 0.2) {
    const crescent = (g: Graphics, from: number, to: number, r1: number, r2: number, c: string, alpha: number) => {
      const p: number[] = [], n = 14, at = (a: number, r: number) => p.push(sx(x + Math.cos(a) * r, y + Math.sin(a) * r), sy(x + Math.cos(a) * r, y + Math.sin(a) * r) - 34);
      for (let i = 0; i <= n; i++) at(from + ((to - from) * i) / n, r2); for (let i = n; i >= 0; i--) { const f = i / n; at(from + (to - from) * f, r2 - (r2 - r1) * Math.sin(f * Math.PI * 0.86 + 0.14)); }
      g.poly(p).fill({ color: c, alpha });
    };
    this.graphic(this.high, life, (g, k) => { const lead = angle + way * wide * (-1 + 2.2 * ease(Math.min(1, k * 1.6))), tail = angle + way * wide * (-1 + 2.1 * Math.max(0, k * 1.5 - 0.5)), a = 1 - k * k; crescent(g, tail, lead, range * (thin - 0.2), range * 1.22, color, a * 0.22); crescent(g, tail, lead, range * (thin - 0.08), range * 1.06, "#2a1a12", a * 0.55); crescent(g, tail, lead, range * thin, range, color, a); crescent(g, tail + way * 0.1, lead, range * (0.5 + thin / 2), range * 0.97, "#ffffff", a); });
  }
  /** Ground shaken: cracks, a ring of broken earth and flying stones. */
  slam(x: number, y: number, r: number, color: string, dark: string) {
    const rays = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2 + Math.random() * 0.4, l: 0.65 + Math.random() * 0.35, b: (Math.random() - 0.5) * 0.5 }));
    this.graphic(this.low, 0.8, (g, k) => {
      const grow = ease(Math.min(1, k * 4)), fade = k < 0.5 ? 1 : 2 - 2 * k, px = sx(x, y), py = sy(x, y);
      for (const q of rays) { const e = r * q.l * grow, m = e * 0.5, tip = (a: number, d: number) => [sx(x + Math.cos(a) * d, y + Math.sin(a) * d), sy(x + Math.cos(a) * d, y + Math.sin(a) * d)] as const, [mx, my] = tip(q.a + q.b * 0.5, m), [ex, ey] = tip(q.a, e), nx = -(my - py) * 0.09, ny = (mx - px) * 0.09; g.poly([px, py, mx + nx, my + ny, ex, ey, mx - nx, my - ny]).fill({ color: dark, alpha: 0.85 * fade }); }
      if (k < 0.5) { const w = ease(k * 2); g.ellipse(px, py, r * TX * 1.41 * w, r * TY * 1.41 * w).stroke({ color, width: 16 * (1 - k * 2) + 1, alpha: 1 - k * 1.6 }); g.ellipse(px, py, r * TX * 1.41 * w * 0.86, r * TY * 1.41 * w * 0.86).stroke({ color: "#ffffff", width: 7 * (1 - k * 2) + 0.5, alpha: 0.9 - k * 1.6 }); }
    });
    this.glow(x, y, color, r * 1.5, 0, 0.4, this.low); this.dust(x, y, Math.round(5 + r * 3), "#f3e2bd", r * 1.1); this.chips(x, y, color, Math.round(4 + r * 3), 1.1, 8);
  }
  /** Lightning, or the path of a very fast blade. */
  chain(from: { x: number; y: number }, to: { x: number; y: number }, color: string) {
    const x1 = sx(from.x, from.y), y1 = sy(from.x, from.y) - 44, x2 = sx(to.x, to.y), y2 = sy(to.x, to.y) - 44, n = 6, bend = Array.from({ length: n + 1 }, (_, i) => (i % n ? (Math.random() - 0.5) * 34 : 0)), len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    this.graphic(this.high, 0.24, (g, k) => { for (const [w, c] of [[13, "#2a1a12"], [9, color], [3.5, "#ffffff"]] as const) { g.moveTo(x1, y1); for (let i = 1; i <= n; i++) g.lineTo(x1 + ((x2 - x1) * i) / n + nx * bend[i]!, y1 + ((y2 - y1) * i) / n + ny * bend[i]!); g.stroke({ color: c, width: w * (1 - k), alpha: c === "#2a1a12" ? 0.5 : 1, join: "round", cap: "round" }); } });
  }
  /** Shows where a click went: arrows that close in on the place. */
  pointer(x: number, y: number, color: string) { this.graphic(this.low, 0.4, (g, k) => { const px = sx(x, y), py = sy(x, y), d = 30 * (1 - ease(k)) + 5; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) { const ax = px + i * d, ay = py + j * d * 0.5; g.poly([ax, ay, ax + i * 15 - j * 8, ay + j * 8 + i * 5, ax + i * 15 + j * 8, ay + j * 8 - i * 5]).fill({ color, alpha: 1 - k * k }).stroke({ color: "#2a1a12", width: 2.5, alpha: 1 - k * k }); } }); }
  trail(x1: number, y1: number, x2: number, y2: number, color: string) {
    const ax = sx(x1, y1), ay = sy(x1, y1) - 36, bx = sx(x2, y2), by = sy(x2, y2) - 36, len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len;
    this.graphic(this.high, 0.3, (g, k) => { const w = 24 * (1 - k), sxx = ax + (bx - ax) * k * 0.8, syy = ay + (by - ay) * k * 0.8; g.poly([sxx, syy, bx + nx * w, by + ny * w, bx, by, bx - nx * w, by - ny * w]).fill({ color, alpha: 1 - k * k }); g.poly([sxx, syy, bx + nx * w * 0.4, by + ny * w * 0.4, bx - nx * w * 0.4, by - ny * w * 0.4]).fill({ color: "#ffffff", alpha: 1 - k }); });
  }
  pillar(x: number, y: number, color: string) {
    const px = sx(x, y), py = sy(x, y); for (const [c, wide, alpha] of [[color, 150, 0.5], ["#ffffff", 50, 0.35]] as const) { const s = this.sprite(this.beam, c, this.high); s.anchor.set(0.5, 1); s.blendMode = "add"; s.position.set(px, py); this.add(0.9, k => { s.scale.set((wide / 64) * (1 - k * 0.8), 1.75); s.alpha = alpha * (1 - k); }, () => this.drop(s)); }
    this.glow(x, y, color, 1.7, 0, 0.7, this.low); this.graphic(this.high, 0.9, (g, k) => { g.ellipse(px, py, 90 * ease(k), 45 * ease(k)).stroke({ color, width: 9 * (1 - k) + 1, alpha: 1 - k }); }); this.sparks(x, y, color, 16, 150);
  }
}
