import { BufferImageSource, ColorMatrixFilter, Container, Sprite, Texture } from "pixi.js";
import type { Around, Weather } from "../content/acts";
import { sx, sy } from "./iso";

/** What a map feels like: weather, light at the edges, shadows of clouds, shining water. And the screen of a hero who is almost down. */
export class Mood {
  /** Lies over the world, moves with it. */ readonly water = new Container(); readonly clouds = new Container();
  /** Lies over the whole window. */ readonly over = new Container(); private bits: { s: Sprite; x: number; y: number; v: number; p: number }[] = []; private edge: Sprite; private red: Sprite; private filter = new ColorMatrixFilter();
  private dot: Texture; private leaf: Texture; private drop: Texture; private mist: Texture; private wave: Texture; private glint: Texture; private plain: Texture; private sunny: Texture; private weather: Weather | undefined; private around: Around = "cliff"; private low = 0; private beat = 0; private calm = matchMedia("(prefers-reduced-motion: reduce)").matches; private grey = -1;
  /** The heart is heard. */ onBeat = () => {};
  constructor() {
    const tex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")!); return Texture.from(c); };
    const ring = (from: number, stops: [number, string][]) => tex(256, 256, g => { const r = g.createRadialGradient(128, 128, from, 128, 128, 182); for (const [k, c] of stops) r.addColorStop(k, c); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
    const dusk: [number, string][] = [[0, "rgba(22,12,40,0)"], [0.55, "rgba(22,12,40,.12)"], [1, "rgba(22,12,40,.58)"]]; this.plain = ring(70, dusk);
    // by day the sun comes in from the upper left. Colour without cover only adds light, so one picture darkens the edges and brightens the corner, and costs nothing more
    const n = 128, data = new Uint8Array(n * n * 4), put = (i: number, v: number) => { data[i] = Math.min(255, v + Math.random() - 0.5); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.max(0, Math.min(1, (Math.hypot(x - 74, y - 71) - 38) / 64)), dark = d < 0.55 ? d * 0.22 : 0.12 + (d - 0.55) * 1.02, l = Math.max(0, 1 - Math.hypot(x, y) / 112) ** 1.7 * 0.72, i = (y * n + x) * 4; put(i, 22 * dark + 92 * l); put(i + 1, 12 * dark + 70 * l); put(i + 2, 40 * dark + 26 * l); data[i + 3] = 255 * dark * (1 - l); }
    this.sunny = new Texture({ source: new BufferImageSource({ resource: data, width: n, height: n, format: "rgba8unorm", alphaMode: "premultiplied-alpha", scaleMode: "linear" }) });
    this.wave = tex(96, 28, g => { g.translate(48, 14); g.lineCap = "round"; g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); g.moveTo(-44, 0); g.quadraticCurveTo(-22, -10, 0, 0); g.quadraticCurveTo(22, 8, 44, 0); g.stroke(); });
    this.glint = tex(64, 24, g => { g.translate(32, 12); g.scale(1, 0.36); const l = g.createRadialGradient(0, 0, 0, 0, 0, 31); l.addColorStop(0, "#fff"); l.addColorStop(0.4, "rgba(255,255,255,.75)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(-32, -33, 64, 66); });
    this.edge = new Sprite(this.plain); this.red = new Sprite(ring(36, [[0, "rgba(150,8,8,0)"], [0.35, "rgba(170,10,8,.2)"], [0.7, "rgba(140,4,6,.72)"], [1, "rgba(50,0,4,.96)"]])); this.red.alpha = 0;
    this.dot = tex(16, 16, g => { g.fillStyle = "#fff"; g.beginPath(); g.arc(8, 8, 5, 0, 7); g.fill(); }); this.drop = tex(6, 46, g => { const l = g.createLinearGradient(0, 0, 0, 46); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(1, "#fff"); g.fillStyle = l; g.fillRect(1.5, 0, 3, 46); });
    this.leaf = tex(26, 18, g => { g.fillStyle = "#fff"; g.strokeStyle = "rgba(42,26,18,.7)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(2, 9); g.quadraticCurveTo(12, -2, 24, 9); g.quadraticCurveTo(12, 20, 2, 9); g.closePath(); g.fill(); g.stroke(); });
    this.mist = tex(256, 128, g => { g.translate(128, 64); g.scale(1, 0.5); const r = g.createRadialGradient(0, 0, 0, 0, 0, 126); r.addColorStop(0, "rgba(255,255,255,.55)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(-128, -128, 256, 256); });
    for (let i = 0; i < 5; i++) { const s = new Sprite(this.mist); s.anchor.set(0.5); s.tint = "#1c1236"; s.alpha = 0.26; s.scale.set(3.4 + i * 0.5, 2.6 + (i % 2)); s.position.set(i * 700, i * 430); this.clouds.addChild(s); }
  }
  /** After a new map: which weather, and what is around. */
  set(weather: Weather | undefined, around: Around, indoors: boolean, leaf: string, sunny = false) {
    this.edge.texture = sunny ? this.sunny : this.plain; this.wetAt = "";
    this.weather = weather; this.around = around; this.low = 0; this.clouds.visible = !indoors; this.over.removeChildren(); for (const b of this.bits) b.s.destroy(); this.bits = [];
    const n = { rain: 90, sand: 70, leaves: 16, dust: 30, mist: 7, embers: 34 }[weather ?? "dust"] * (weather ? 1 : 0) * (this.calm ? 0.4 : 1);
    for (let i = 0; i < n; i++) {
      const s = new Sprite(weather === "rain" ? this.drop : weather === "leaves" ? this.leaf : weather === "mist" ? this.mist : this.dot), v = 0.6 + Math.random() * 0.8; s.anchor.set(0.5);
      if (weather === "rain") { s.alpha = 0.3 + v * 0.2; s.rotation = 0.22; s.tint = "#d8ecff"; s.scale.set(0.8, v); } else if (weather === "sand") { s.tint = i % 3 ? "#ffe2a6" : "#c98a4b"; s.alpha = 0.55; s.scale.set(1.5 + v * 3, 0.24 + v * 0.1); s.rotation = 0.12; } else if (weather === "leaves") { s.tint = i % 3 ? leaf : "#f0b84a"; s.scale.set(0.5 + v * 0.35); } else if (weather === "mist") { s.alpha = 0.34; s.scale.set(3 + v * 2, 2 + v); } else if (weather === "embers") { s.tint = i % 2 ? "#ffb04a" : "#ff7a2c"; s.blendMode = "add"; s.scale.set(0.2 + v * 0.22); } else { s.tint = "#fff0cc"; s.alpha = 0.4; s.scale.set(0.18 + v * 0.2); }
      this.over.addChild(s); this.bits.push({ s, x: Math.random() * 2000, y: Math.random() * 2000, v, p: Math.random() * 7 });
    }
    this.over.addChild(this.edge, this.red);
  }
  /** part: health of the hero from 0 to 1. world: what turns grey. cam: where the camera is, so the weather stays in the world. */
  step(dt: number, time: number, part: number, dead: boolean, world: Container, width: number, height: number, cam: { x: number; y: number }) {
    for (const b of this.bits) {
      const w = width + 240, h = height + 160, k = this.weather, vx = k === "rain" ? -150 : k === "sand" ? 720 : k === "leaves" ? 46 : k === "mist" ? 14 : k === "embers" ? 12 : 26, vy = k === "rain" ? 940 : k === "sand" ? 90 : k === "leaves" ? 52 : k === "embers" ? -64 : k === "mist" ? 0 : 7;
      b.x += vx * b.v * dt; b.y += vy * b.v * dt; const sway = k === "leaves" || k === "embers" ? Math.sin(time * 1.7 + b.p) * 26 : 0, wrap = (n: number, m: number) => ((n % m) + m) % m;
      b.s.position.set(wrap(b.x + sway - cam.x * (0.8 + b.v * 0.2), w) - 120, wrap(b.y - cam.y * (0.8 + b.v * 0.2), h) - 80); if (k === "leaves") { b.s.rotation = time * b.v + b.p; b.s.scale.y = 0.6 * Math.cos(time * 2.2 * b.v + b.p); } if (k === "embers") b.s.alpha = 0.5 + Math.sin(time * 5 + b.p) * 0.4;
    }
    for (const [i, c] of this.clouds.children.entries()) { c.x += (11 + i * 2) * dt; if (c.x - cam.x > 1500) c.x -= 3000; if (c.x - cam.x < -1500) c.x += 3000; if (c.y - cam.y > 1100) c.y -= 2200; if (c.y - cam.y < -1100) c.y += 2200; }
    for (const s of [this.edge, this.red]) { s.width = width; s.height = height; }
    // from half the health on the edges close in; below a third the colours fade and the heart is heard
    const want = dead ? 0.6 : Math.max(0, Math.min(1, (0.5 - part) / 0.4)); this.low += (want - this.low) * Math.min(1, dt * 5);
    let pulse = 0; if (this.low > 0.36 && !dead) { const every = 1.15 - this.low * 0.55, was = this.beat; this.beat = (this.beat + dt / every) % 1; if (this.beat < was) this.onBeat(); pulse = this.calm ? 0 : Math.exp(-this.beat * 5) + 0.7 * Math.exp(-Math.abs(this.beat - 0.22) * 16); }
    this.red.alpha = Math.min(1, this.low * 0.82 + pulse * this.low * 0.3); this.red.visible = this.red.alpha > 0.004;
    const grey = Math.round(Math.max(0, this.low - 0.2) * 20) / 20; if (grey !== this.grey) { this.grey = grey; if (grey > 0.02) { this.filter.reset(); this.filter.saturate(-0.85 * grey, false); this.filter.brightness(1 - 0.5 * grey, true); world.filters = [this.filter]; } else world.filters = []; }
  }
  private wet: { x: number; y: number; r: number }[] = []; private wetAt = "";
  /** Small waves and glints on all water in view. The waves are sprites, so nothing is drawn anew while time passes. */
  shine(time: number, left: number, right: number, top: number, bottom: number, wet: (x: number, y: number) => boolean, color: string) {
    if (this.calm) time = 0; const s0 = Math.floor(top / 26), d0 = Math.floor(left / 52), s1 = Math.ceil(bottom / 26), d1 = Math.ceil(right / 52), at = `${s0},${d0},${s1},${d1}`;
    if (this.wetAt !== at) {
      this.wetAt = at; this.wet = []; const most = this.around === "water" ? 0.4 : 0.8;
      for (let s = s0; s < s1; s++) for (let d = d0; d < d1; d++) { if ((s + d) & 1) continue; const x = (s + d) / 2, y = (s - d) / 2, n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453, r = n - Math.floor(n); if (r <= most && wet(x, y)) this.wet.push({ x: sx(x + 0.5, y + 0.5), y: sy(x + 0.5, y + 0.5) + r * 14, r }); }
      while (this.water.children.length < this.wet.length) { const w = new Sprite(this.wave); w.anchor.set(0.5); this.water.addChild(w); }
      for (const [i, w] of (this.water.children as Sprite[]).entries()) { const p = this.wet[i]; w.visible = !!p; if (!p) continue; const glint = p.r * 100 % 1 < 0.22; w.texture = glint ? this.glint : this.wave; w.tint = glint ? "#ffffff" : color; w.y = p.y; }
    }
    for (const [i, p] of this.wet.entries()) { const w = this.water.children[i] as Sprite, k = (time * 0.32 + p.r * 9) % 1, a = Math.sin(k * Math.PI); w.x = p.x + Math.sin(time + p.r * 20) * 5; if (w.texture === this.glint) { w.scale.set(0.2 + a * 0.22, 0.18 + a * 0.14); w.alpha = a * a * 0.75; } else { w.scale.set((9 + a * 13) / 44, 0.2 + a * 0.3); w.alpha = 0.3 + a * 0.4; } }
  }
}
