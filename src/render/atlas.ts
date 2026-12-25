import type { Game } from "../core/game";
import { tileAt, type GameMap, type Spot, type Tile } from "../core/map";
import { sx, sy, TX, TY } from "./iso";

/** The map of the area: the small one in the corner and the large one in its own window. */
export interface View { w: number; h: number; /** Size of the land compared with the world on the screen. */ k: number; /** The middle of the picture, in pixels of the world. */ x: number; y: number }
/** What a mark on the map means. */
export type Sign = "you" | "friend" | "goal" | "gate" | "open" | "chest" | "wordchest" | "well" | "cage" | "sign" | "keg" | "door" | "key" | "keeper" | "teller" | "pick" | "merchant" | "guide" | "fork" | "lost" | "ware" | "raider" | "leader" | "sack" | "place";
export const SIGNS: Record<Sign, { name: string; color: string }> = {
  you: { name: "You", color: "#ffffff" }, friend: { name: "Friend", color: "#8ff08a" }, goal: { name: "This way", color: "#ffe14a" }, gate: { name: "Gate, closed", color: "#b9a184" }, open: { name: "Gate, open", color: "#ffe14a" },
  leader: { name: "Leader or captain", color: "#ff2f2f" }, raider: { name: "Raider", color: "#e8553f" }, sack: { name: "Runs away with loot", color: "#ffe14a" }, cage: { name: "Captured traveler", color: "#ffffff" },
  chest: { name: "Chest", color: "#ff9d2e" }, wordchest: { name: "Word chest", color: "#2fc0b6" }, well: { name: "Well", color: "#5fc9ef" }, sign: { name: "Road sign", color: "#c9a6ff" }, keg: { name: "Keg", color: "#8a4a26" }, door: { name: "Locked door", color: "#8fa6c4" }, key: { name: "Key", color: "#ffcf3f" }, keeper: { name: "Gatekeeper", color: "#8fe07a" }, teller: { name: "Treasure keeper", color: "#8fe07a" }, merchant: { name: "Merchant", color: "#ffd35c" }, guide: { name: "Road guide", color: "#8fe07a" }, fork: { name: "Door at the fork", color: "#2fc0b6" }, lost: { name: "Lost traveler", color: "#8fe07a" }, ware: { name: "Lost things", color: "#dc9a4c" }, pick: { name: "One of three chests", color: "#ff9d2e" }, place: { name: "Place", color: "#f08a24" },
};
export const PLACES = { smith: "Smithy", camp: "Hero tent", travel: "Travel", units: "Companions", trader: "Trader", cook: "Cook", farm: "Field", wood: "Workshop", school: "School", stable: "Stable", spring: "Well", orchard: "Orchard", bakery: "Bakery", guests: "Guest house", shop: "Shop", library: "Library" };
const placeOf = (type: string) => (PLACES as Partial<Record<string, string>>)[type];
const LAND: Record<Tile, string> = { 0: "", 1: "#d9b77c", 2: "#f7dfa6", 3: "#4ab2cc", 4: "#a98455", 5: "#c08a50", 6: "#e6dcc6", 7: "#b98a4a", 8: "#c08a50" }, INK = "#2a1a12", SIGHT = 9;

/** Marks what lies close to a hero as seen. */
export function look(m: GameMap, seen: Uint8Array, at: Spot) { for (let y = Math.max(0, Math.floor(at.y - SIGHT)); y <= Math.min(m.height - 1, at.y + SIGHT); y++) for (let x = Math.max(0, Math.floor(at.x - SIGHT)); x <= Math.min(m.width - 1, at.x + SIGHT); x++) if (Math.hypot(x - at.x, y - at.y) < SIGHT) seen[y * m.width + x] = 1; }
/** Shows all land that was seen as large as it fits, but not larger than most. */
export function fit(m: GameMap, seen: Uint8Array, w: number, h: number, edge: number, most: number): View {
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
  for (let y = 0; y < m.height; y++) for (let x = 0; x < m.width; x++) if (seen[y * m.width + x] && tileAt(m, x, y)) { l = Math.min(l, x - y - 1); r = Math.max(r, x - y + 1); t = Math.min(t, x + y); b = Math.max(b, x + y + 2); }
  if (l > r) return { w, h, k: most, x: sx(m.start.x, m.start.y), y: sy(m.start.x, m.start.y) };
  return { w, h, k: Math.min(most, (w - edge * 2) / ((r - l) * TX), (h - edge * 2) / ((b - t) * TY)), x: ((l + r) / 2) * TX, y: ((t + b) / 2) * TY };
}
const near = <T extends Spot>(list: T[], at: Spot) => [...list].sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0];
/** Where the hero has to go now, but only to a place that was already seen: the way there has to be found. The first map shows it from the start. */
export function aimOf(g: Game, seen: Uint8Array): Spot | undefined {
  const m = g.map, h = g.hero; if (!g.stage) return undefined; const known = (p: Spot) => !g.stage!.index || !!seen[Math.floor(p.y) * m.width + Math.floor(p.x)], one = (p: Spot) => (known(p) ? p : undefined);
  const goal = g.stage.goal, found = g.goal.done ? one(m.exit) : goal === "rescue" ? near(m.things.filter(t => t.type === "cage" && !t.used && known(t)), h) : goal === "hunt" ? near(g.foes.filter(f => f.captain && known(f)), h) : goal === "road" ? near(g.foes.filter(known), h) : one(m.arena);
  // with a key in the hand, the door it belongs to
  return found ?? near(m.things.filter(t => t.type === "door" && !t.used && known(t) && g.hasKey(t.lock!)), h);
}
/** Draws the land that was seen with everything on it, and returns the kinds of marks that are in the picture.
 *  size: how large marks are. large: the whole land, a square gate, names of the places in the camp, and the pointer next to the hero instead of at the edge. */
export function drawMap(c: CanvasRenderingContext2D, g: Game, seen: Uint8Array, v: View, size: number, colorOf: (id: number) => string, large?: { font: number }): Set<Sign> {
  const m = g.map, h = g.hero, k = v.k, on = new Set<Sign>(), left = v.w / 2 - v.x * k, top = v.h / 2 - v.y * k, wide = TX * k + 0.6, high = TY * k + 0.6;
  const at = (p: Spot) => [left + sx(p.x, p.y) * k, top + sy(p.x, p.y) * k] as const, known = (p: Spot) => seen[Math.floor(p.y) * m.width + Math.floor(p.x)], far = large ? Infinity : 26;
  c.clearRect(0, 0, v.w, v.h);
  for (let y = Math.max(0, Math.floor(h.y - far)); y < Math.min(m.height, h.y + far); y++) for (let x = Math.max(0, Math.floor(h.x - far)); x < Math.min(m.width, h.x + far); x++) { const t = tileAt(m, x, y); if (!t || !seen[y * m.width + x]) continue; const [px, py] = at({ x: x + 0.5, y: y + 0.5 }); c.fillStyle = LAND[t]; c.beginPath(); c.moveTo(px, py - high); c.lineTo(px + wide, py); c.lineTo(px, py + high); c.lineTo(px - wide, py); c.fill(); }
  const dot = (p: Spot, sign: Sign, r: number, color = SIGNS[sign].color) => {
    const [px, py] = at(p); on.add(sign); r *= size; const line = (large && sign === "raider" ? 1.2 : 2.5) * size;
    for (const [rr, fill] of [[r + line, INK], [r, color]] as const) { c.fillStyle = fill; c.beginPath(); if (large && (sign === "gate" || sign === "open" || sign === "door" || sign === "fork")) c.rect(px - rr, py - rr, rr * 2, rr * 2); else c.arc(px, py, rr, 0, 7); c.fill(); }
  };
  const things = m.things.filter(t => !t.used && t.type !== "jar" && t.type !== "pile" && t.type !== "gatekeep" && !(t.type === "ware" && t.ware === g.held) && known(t));
  const showThings = () => { for (const t of things) { const place = !!placeOf(t.type); dot(t, place ? "place" : t.type === "exit" ? (g.goal.done ? "open" : "gate") : (t.type as Sign), t.type === "exit" ? 8 : 5.5); } };
  // on the large map a crowd of raiders must not hide a chest
  if (!large) showThings();
  for (const f of g.foes) if (known(f)) dot(f, f.sack ? "sack" : f.boss || f.captain ? "leader" : "raider", f.boss ? 9 : f.trait || f.sack ? 6 : large ? 2.6 : 3.4);
  if (large) showThings();
  for (const p of g.players) if (p !== g.me && !p.away) dot(p.hero, "friend", p.hero.dead ? 4 : 6, colorOf(p.id));
  dot(h, "you", 6.5);
  if (large) {
    c.font = `800 ${large.font}px Nunito, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = large.font / 3.5; c.strokeStyle = INK; c.fillStyle = "#ffffff";
    // a name stands above its place, or below it when it would lie on another name or mark
    const full = [h, ...things].map(p => { const [x, y] = at(p), r = 8 * size; return { p, x, y, w: r, h: r }; }) as { p: Spot | null; x: number; y: number; w: number; h: number }[];
    for (const t of things) {
      const name = placeOf(t.type); if (!name) continue; const [px, py] = at(t), w = c.measureText(name).width / 2 + 2 * size, x = Math.max(w, Math.min(v.w - w, px)), h = large.font / 2, off = 9 * size + h;
      const hits = (y: number) => full.filter(b => b.p !== t && Math.abs(b.x - x) < b.w + w && Math.abs(b.y - y) < b.h + h).length, y = hits(py - off) <= hits(py + off) ? py - off : py + off; full.push({ p: null, x, y, w, h }); c.strokeText(name, x, y); c.fillText(name, x, y);
    }
  }
  const goal = aimOf(g, seen);
  if (goal && Math.hypot(goal.x - h.x, goal.y - h.y) > 7) {
    const [hx, hy] = at(h), a = Math.atan2(sy(goal.x, goal.y) - sy(h.x, h.y), sx(goal.x, goal.y) - sx(h.x, h.y)), e = large ? 26 * size : Math.min((v.w / 2 - 18) / Math.abs(Math.cos(a) || 1e-6), (v.h / 2 - 18) / Math.abs(Math.sin(a) || 1e-6)); on.add("goal");
    c.save(); c.translate(hx + Math.cos(a) * e, hy + Math.sin(a) * e); c.rotate(a); c.scale(size, size); c.fillStyle = SIGNS.goal.color; c.strokeStyle = INK; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); c.moveTo(14, 0); c.lineTo(-10, -11); c.lineTo(-10, 11); c.closePath(); c.stroke(); c.fill(); c.restore();
  }
  return on;
}
