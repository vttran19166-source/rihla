import { ARM } from "../content/balance";
import { plotById } from "../content/village";
import { isTouch, textSize } from "../platform/device";
import { lives, villageProps, waits } from "../core/village";
import { PEOPLE, personById, type PersonId } from "../content/talks";
import { wantsTalk } from "../core/talks";
import { SUPPLY } from "../content/supplies";
import "pixi.js/unsafe-eval";
import { Application, BitmapText, Container, Graphics, Sprite, Text, Texture, type WebGLRenderer } from "pixi.js";
import { orderAt } from "../core/orders";
import type { AllyState } from "../core/allies";
import { ACTS, themeOf, type Theme } from "../content/acts";
import { EDGES } from "../content/weapons";
import { FOES } from "../content/foes";
import { AILS, ailsOf } from "../content/ails";
import { TEAM } from "../content/balance";
import { RARITIES } from "../content/items";
import type { Area, Drop, FoeState, Game, GameEvent, Shot } from "../core/game";
import { layersOf, swarm } from "../core/game";
import { isSoft, streamOf } from "../core/lure";
import { COLOURS } from "../content/lure";
import { wordOf } from "../core/words";
import { tileAt, type Prop, type Thing } from "../core/map";
import { nameOf } from "../core/items";
import { dressed, type Look } from "../core/look";
import type { Player } from "../core/player";
import { drawIcon, pieceOf } from "./armor";
import { HeroFigure } from "./herofigure";
import { loadItemArt } from "./itemart";
import { HEIGHT, loadHeads } from "./rig";
import { hueById } from "../content/riddles";
import { pictureOfFoe, picturesFor } from "./pictures";
import { artUrl, loadSheet, sheet, type Sheet } from "./art";
import { Effects } from "./fx";
import { CHUNK } from "./ground";
import { chargeOf, counts, GIFTS, giftsOf } from "./gifts";
import { isMarked, paintMarks, Pile, type MarkState } from "./marks";
import { Land } from "./land";
import { Mood } from "./mood";
import { sx, sy, toWorld, TX, TY } from "./iso";
import { signUrl } from "../content/signs";
import { callText, GUIDE, LOST } from "../content/wayfarers";
import { ARROW } from "../content/arrows";
import { GADGET, TOOL } from "../content/gadgets";
import * as S from "./shapes";
import * as O from "./oasis";
import { drawProp, lookOf } from "./scenery";
import { buildingById, BUILDINGS, GOOD, isBuilding, isGood, OASIS_FULL, type BuildId } from "../content/oasis";
import { BUILD_AT, builtLevel, canRaise, oasisProps } from "../core/oasis";

/** One to ten, said when raiders fall quickly. */
const NUMBERS = ["وَاحِد", "اِثْنَان", "ثَلَاثَة", "أَرْبَعَة", "خَمْسَة", "سِتَّة", "سَبْعَة", "ثَمَانِيَة", "تِسْعَة", "عَشَرَة"];
/** Pixels that a figure of size 1 stands tall. */
export const TALL = 92;
/** Where the sun throws a shadow: so far to the right and up for every pixel of height. */
const SUN = { x: 0.6, y: 0.27 }, LEAN = Math.atan2(-SUN.x, SUN.y), LONG = Math.hypot(SUN.x, SUN.y);
/** Every sign that the labels need. */
const SIGNS = " !\"'()*+,-./0123456789:;?ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz·";
interface Figure { /** Hides what is below the edge of a pit. */ mask?: Graphics; /** What weapons left on it. */ marks?: MarkState; sack?: Sprite; /** Its shadow on the ground. */ cast: Sprite; /** Javelins in its body, and how many are drawn; the sign of the crook above it. */ pins?: Graphics; pinned?: number; cracks?: number; crackle?: Graphics; flock?: Graphics; /** Turn of a rolling body, and the skins an onion had last. */ spin?: number; /** Seconds in the air. */ air?: number; skins?: number; box: Container; body: Sprite; flash: Sprite; bar: Graphics; label: BitmapText | Text | null; art: Sheet; scale: number; phase: number; lean: number; squash: number; hop: number; shown: number }
/** On a phone the world is shown smaller, so the letters in it are made larger again. */
let letters = 1;
const label = (text: string, color: string, size: number): BitmapText | Text => { if (/[\u0620-\u06ff]{2}/.test(text)) return joinedLabel(text, color, size); const t = new BitmapText({ text, style: { fontFamily: "Nunito", fontWeight: "800", fontSize: 40, fill: "#ffffff", stroke: { color: "#2a1a12", width: 9 } } }); t.tint = color; t.scale.set((size * letters) / 40); t.anchor.set(0.5, 1); return t; };
/** Letters that join, like Arabic and Urdu, need real text. */
const joinedLabel = (text: string, color: string, size: number) => { const t = new Text({ text, style: { fontFamily: "Nunito, 'Noto Naskh Arabic'", fontWeight: "800", fontSize: size * letters * 2, fill: color, stroke: { color: "#2a1a12", width: 9 } } }); t.scale.set(0.5); t.anchor.set(0.5, 1); return t; };
/** Names can be in any alphabet. */
const nameLabel = (text: string, color: string, size: number) => (/^[\u0020-\u024f]*$/.test(text) ? label : joinedLabel)(text, color, size);
/** How far the Arabic under a name lifts everything above it. */
const lift = (size: number) => size * 1.5 * letters;
/** The name of a person or place with its Arabic below it. y is the lower edge of both. */
const signOf = (text: string, ar: string, color: string, size: number, y: number, x = 0) => {
  const both = new Container(), name = label(text, color, size), t = new Text({ text: ar, style: { fontFamily: "'Noto Naskh Arabic', serif", fontWeight: "700", fontSize: size * 1.3 * letters * 2, fill: color, stroke: { color: "#2a1a12", width: 8, join: "round" }, padding: 12 } });
  t.scale.set(0.5); t.anchor.set(0.5, 1); t.y = size * 0.34 * letters; name.y = -lift(size); both.position.set(x, y); both.addChild(t, name); return both;
};
/** Colours of the bits that fly off when something breaks. */
export const JUICE: Record<string, string> = { foe_t0_0a: "#e8332e", foe_t0_0b: "#4a54b8", foe_t0_1a: "#ff8a2b", foe_t0_1b: "#7a3a9a", foe_t0_2a: "#ff8a2b", foe_t0_2b: "#d8b05c", foe_t0_3a: "#ffcf3f", foe_t0_3b: "#e8433f", foe_t0_stone: "#dcc08a", foe_t1_0a: "#ffe24a", foe_t1_1a: "#ff9a2b", foe_t2_0a: "#ff5fa8", foe_t2_1a: "#e3b45a", foe_t2_2a: "#9a2756", foe_t2_3a: "#b85a48", foe_t2_stone: "#c99a6a", foe_t3_0a: "#ea2f3c", foe_t3_1a: "#35a845", foe_t3_2a: "#ffcf3f", foe_t3_3a: "#3f9a4a", foe_t3_stone: "#8f9db0", foe_t4_0a: "#8a5a3c", foe_t4_1a: "#5f7f4a", foe_t4_2a: "#b0b45a", foe_t4_3a: "#ff8a2b", foe_t4_stone: "#77737f", foe_x_lime: "#a6e05a", foe_x_cherry: "#c8234a", foe_x_greentomato: "#a5cf4a", foe_x_garlic: "#efe9da", foe_x_zucchini: "#3f8f45", foe_x_turnip: "#d9a3d6", foe_x_redonion: "#9a2f7a", foe_x_date: "#6b3214", boss0: "#3fae4a", boss1: "#ff9a2b", boss2: "#ff8a2b", boss3: "#ea2f3c", boss4: "#7a3a9a" };
const LOOK: Record<Area["look"], [string, string]> = { warn: ["#e8412e", "#ffd0a8"], sand: ["#e9b95a", "#fff0c4"], oil: ["#ff7a2c", "#ffd35c"], rain: ["#ffe14a", "#ffffff"], fire: ["#ff7a2c", "#ffd35c"], stones: ["#a08a70", "#e6d8bd"], smoke: ["#8b8494", "#d8d2de"], banner: ["#5c9e42", "#d9f0b0"], rock: ["#e8412e", "#ffd0a8"], bolt: ["#e8412e", "#ffe14a"], keg: ["#e8412e", "#ffe14a"], net: ["#4d9bb8", "#dff4ff"], juice: ["#f08a2e", "#ffd98a"], fruit: ["#e8412e", "#ffd0a8"], sprout: ["#e8412e", "#ffd0a8"], kettle: ["#7fbf5a", "#e2f5c0"], flag: ["#c8372f", "#ffb0a0"], catapult: ["#3f7f86", "#c4e6e6"], bees: ["#e0a21e", "#fff0b0"], light: ["#ffc83f", "#fff6cf"], tears: ["#b04a9a", "#ffd0f0"], venom: ["#5f9e2a", "#c9f27a"], syrup: ["#8a5426", "#e0a765"] };
/** Juice of the leaders and of the beet, by region: melon, orange, beet. */
const PUDDLE: [string, string][] = [["#e2404a", "#ffb0a8"], ["#e0651a", "#ffb03a"], ["#9a2756", "#e58ab0"]];

/** The lantern on the ground, on its short pole. */
const lamp = () => { const g = new Graphics(); g.moveTo(0, 0).lineTo(0, -34).stroke({ color: "#2a1a12", width: 12, cap: "round" }); g.moveTo(0, 0).lineTo(0, -34).stroke({ color: "#a5713f", width: 6, cap: "round" }); g.circle(0, -58, 40).fill({ color: "#fff0a8", alpha: 0.35 }); g.poly([-13, -76, 13, -76, 17, -38, -17, -38]).fill("#ffd35c").stroke({ color: "#2a1a12", width: 5, join: "round" }); g.poly([-4, -40, -8, -52, 0, -68, 8, -52, 4, -40]).fill("#ffffff"); g.poly([-18, -76, -7, -90, 7, -90, 18, -76]).fill("#c79a4a").stroke({ color: "#2a1a12", width: 5, join: "round" }); g.rect(-19, -39, 38, 8).fill("#c79a4a").stroke({ color: "#2a1a12", width: 4 }); return g; };
/** How high above its shadow something thrown is. part: of the way, 0 to 1. */
const over = (part: number, high: number) => 4 * part * (1 - part) * high;
export class Scene {
  readonly app = new Application(); private world = new Container(); private floor = new Container(); private marks = new Graphics(); private air = new Graphics(); /** Your own health at your feet, above everybody who stands in front. */ private own = new Graphics(); private friends = new Map<string, Figure & { stars: number; tag: Graphics }>(); private banners = new Map<Area, Container>(); /** Where the mouse is, in the window. */ mouse: { x: number; y: number } | null = null; /** The mouse is over a raider. */ overFoe = false; private things = new Container(); private lights = new Container(); private shade = new Sprite(Texture.WHITE); private lamp!: Texture;
  fx!: Effects; private game!: Game; private ground!: Land; private chunks = new Map<string, Sprite>(); private figures = new Map<number, Figure>(); private heroes = new Map<number, { figure: HeroFigure; tag: Graphics; /** How full the big moment is. */ load?: Graphics; full?: number; name: BitmapText | Text | null; shown: string; look: unknown; bush?: Sprite | null; /** Signs of what raiders did to it. */ ails?: Pile; /** Its rind, in plates behind and in front of it. */ rind?: [Pile, Pile] }>(); private hoops = new Container(); private hoopsUsed = 0; private inked = false; private ahead = 0; private drops = new Map<Drop, { box: Container; beam: Sprite | null }>(); private shots = new Map<Shot, Container>(); private objects = new Map<Thing, { box: Container; paint: () => void }>();
  private shake = 0; private camX = 0; private camY = 0; private time = 0; private swing = 1; private act = 0; private textures = new Map<string, { t: Texture; d: S.Drawing }>(); private propViews: { s: Sprite; x: number; y: number; dark: Sprite[]; sway: number; tall: boolean }[] = [];
  readonly mood = new Mood(); private theme!: Theme; private shadows = new Container(); private shadowTex!: Texture; private sunk = 0.2; private fires: Prop[] = []; private streak = 0; private streakEnd = 0;
  zoom = 1; shaking = true; private icons = new Map<string, Texture>();

  async start(host: HTMLElement) {
    await this.app.init({ resizeTo: host, antialias: true, autoDensity: true, resolution: Math.min(2, window.devicePixelRatio || 1), backgroundColor: "#c78f4c", preference: "webgl", autoStart: false });
    host.prepend(this.app.canvas);
    this.fx = new Effects(); this.things.sortableChildren = true;
    const sc = document.createElement("canvas"); sc.width = 128; sc.height = 64; const sg = sc.getContext("2d")!; sg.scale(1, 0.5); const soft = sg.createRadialGradient(64, 64, 8, 64, 64, 62); soft.addColorStop(0, "rgba(26,14,40,.62)"); soft.addColorStop(0.55, "rgba(26,14,40,.34)"); soft.addColorStop(1, "rgba(26,14,40,0)"); sg.fillStyle = soft; sg.fillRect(0, 0, 128, 128); this.shadowTex = Texture.from(sc);
    this.world.addChild(this.floor, this.mood.water, this.shadows, this.fx.low, this.marks, this.hoops, this.things, this.air, this.own, this.mood.clouds, this.fx.high, this.fx.texts); this.app.stage.addChild(this.world, this.shade, this.lights, this.mood.over);
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, light = g.createRadialGradient(128, 128, 0, 128, 128, 128); light.addColorStop(0, "rgba(255,214,140,.42)"); light.addColorStop(0.5, "rgba(255,180,90,.17)"); light.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = light; g.fillRect(0, 0, 256, 256); this.lamp = Texture.from(c);
    // all signs of the labels at once: otherwise the first numbers of a fight are drawn while it runs
    for (const t of [label(SIGNS, "#ffffff", 16), this.fx.figures(SIGNS)]) { void t.width; this.fx.texts.addChild(t); this.app.render(); t.destroy(); } this.warm([this.shadowTex, this.lamp, ...this.fx.textures]);
  }
  /** Brings pictures to the graphics card now and not in the middle of a fight. */
  private warm(list: Iterable<Texture>) { const r = this.app.renderer as WebGLRenderer; for (const t of list) r.texture.initSource(t.source); }
  async show(game: Game) {
    const act = ACTS[game.stage?.act ?? 0]!;
    await Promise.all([loadHeads(), loadItemArt(), ...[...picturesFor(game)].map(loadSheet)]);
    this.clear(); this.lookFrom(this.app.screen.width, this.app.screen.height); this.game = game; this.act = game.stage?.act ?? 0;
    const mood = game.stage?.mood; this.theme = themeOf(game.stage); this.app.renderer.background.color = this.theme.deep; this.ground = new Land(game.map, this.theme, mood?.around); this.sunk = this.dim ? 0.15 : 0.3; this.mood.set(mood ? mood.weather : "leaves", mood?.around ?? "cliff", mood?.around === "walls", this.theme.leaf, !this.dim); this.streak = 0;
    this.mate(game.me);
    for (const p of game.map.props) this.prop(p); if (!game.stage) this.village();
    for (const t of game.map.things) this.thing(t);
    this.camX = sx(game.hero.x, game.hero.y); this.camY = sy(game.hero.x, game.hero.y);
    const light = (this.night() && act.theme.night) || mood?.light; this.shade.visible = !!light; this.shade.tint = light ?? "#ffffff"; this.shade.blendMode = "multiply";
    // the land around the start and all pictures are ready before the screen opens
    this.warm([...this.textures.values()].map(v => v.t)); this.warm([...picturesFor(game)].flatMap(k => [sheet(k)?.frames[0], sheet(k)?.blue[0]]).filter(t => !!t)); const v = this.view(); this.paintGround(v.left, v.right, v.top, v.bottom, true);
  }
  /** No sun: at night, indoors, in rain or mist. */
  private get dim() { const m = this.game.stage?.mood; return this.night() || m?.around === "walls" || m?.weather === "rain" || m?.weather === "mist"; }
  /** Shows other equipment, looks or dyes at once. */
  dress() { this.heroes.get(this.game.me.id)?.figure.dress(dressed(this.game.save)); }
  /** The player chose another hero. */
  mateAgain(id: number) { const v = this.heroes.get(id); if (v) { v.figure.box.destroy({ children: true }); this.heroes.delete(id); } }
  /** The colour of a player: on the ring, the name and the small map. */
  static colorOf(id: number) { return ["#ffffff", "#7fd0ff", "#ffb84d", "#8fe07a", "#ff9ecb", "#c9a6ff"][(id - 1) % 6]!; }
  /** The figure of a player. Friends bring their own look, which can change while playing. */
  private mate(p: Player & { look?: Look }) {
    let v = this.heroes.get(p.id); const mine = p === this.game.me, look = !mine && p.look ? p.look : null;
    if (!v) { v = { figure: new HeroFigure(look ?? dressed(p.save), p.kind.size * TALL * 1.12), tag: new Graphics(), name: null, shown: "", look }; v.figure.box.addChild(v.tag); v.tag.y = -p.kind.size * TALL - 16; v.figure.box.addChildAt(this.shadow(0, 0, 32), 0); this.shadows.addChild(this.lay(v.figure.outline, v.figure.box)); this.things.addChild(v.figure.box); this.heroes.set(p.id, v); }
    if (look && v.look !== look) { v.look = look; v.figure.dress(look); }
    return v;
  }
  /** The big moment of the weapon fills a ring on the ground; when it is ready the ring shines. */
  private paintLoad(v: { figure: HeroFigure; load?: Graphics; full?: number }, p: Player) {
    const part = p.hero.dead ? 0 : Math.round(p.load * 40) / 40; if (part >= 1 && v.load) v.load.alpha = 0.8 + Math.sin(this.time * 9) * 0.2; if ((v.full ?? 0) === part) return; v.full = part;
    if (!v.load) { v.load = new Graphics(); v.figure.box.addChildAt(v.load, 1); } const g = v.load, color = part >= 1 ? "#ffd23f" : p.edge.color; g.clear(); g.alpha = 1; if (!part) return;
    const arc = (to: number, w: number, c: string, a: number) => { for (let i = 0; i <= 36 * to; i++) { const t = -Math.PI / 2 + (i / 36) * Math.PI * 2, x = Math.cos(t) * 50, y = Math.sin(t) * 25; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke({ color: c, width: w, alpha: a, cap: "round" }); };
    arc(1, 13, "#2a1a12", 0.45); arc(part, 13, "#2a1a12", 0.9); arc(part, 8, color, 1); if (part >= 1) arc(1, 18, "#ffd23f", 0.28);
  }
  private paintMate(p: Player, dt: number) {
    const v = this.mate(p), h = p.hero, box = v.figure.box, mine = p === this.game.me; box.visible = !p.away; if (p.away) { v.figure.outline.visible = false; return; }
    this.paintGifts(v, p, dt); v.figure.update(p, dt, this.time); box.position.set(sx(h.x, h.y), sy(h.x, h.y)); box.zIndex = box.y; this.throwOf(v.figure.outline, box.x, box.y, p.kind.size * TALL * 1.12 / HEIGHT / 0.6, h.face, 0, 0); v.figure.outline.visible = !h.dead && h.dodge <= 0;
    // a bush with two feet: it sways when the hero walks
    const hidden = h.unseen > 0 && !h.dead; if (hidden && !v.bush) { v.bush = this.draw(`disguise${this.act}`, () => drawProp("bush", this.theme, 0), 1.75); v.bush.y = 4; box.addChild(v.bush); this.fx.chips(h.x, h.y, this.theme.leaf, 14, 1, 50); } if (!hidden && v.bush) { v.bush.destroy(); v.bush = null; this.fx.chips(h.x, h.y, this.theme.leaf, 18, 1, 60); } if (v.bush) v.bush.rotation = h.moving ? Math.sin(this.time * 13) * 0.09 : 0;
    if (h.moving && !h.dead && Math.random() < dt * (h.dodge > 0 ? 60 : 7)) this.fx.dust(h.x, h.y, 1, "#f3e2bd", 0.4);
    // below the ring of the big moment, when the weapon has one
    if (mine) { this.paintLoad(v, p); this.own.position.set(box.x, box.y + (p.arm.big ? 32 : 12)); }
    this.paintAils(v, p, dt);
    // friends have a name and a bar; whoever is down shows how far the help is
    const part = h.health / p.sheet.health, key = `${mine ? "" : p.name}|${Math.round(part * 40)}|${h.dead ? Math.ceil(h.down) : ""}|${Math.round(h.help * 20)}`; if (v.shown === key) return; v.shown = key; const t = v.tag; t.clear();
    // once health matters it is shown where you look in a fight
    if (mine) { const o = this.own.clear(); if (!h.dead && part < 0.5) { o.roundRect(-34, 0, 68, 14, 6).fill("#2a1a12"); o.roundRect(-31, 3, 62, 8, 3).fill("#6b4a38"); o.roundRect(-31, 3, Math.max(4, 62 * part), 8, 3).fill(part < 0.33 ? "#ff4a32" : "#ffb03a"); } }
    if (v.name) { v.name.destroy(); v.name = null; } const text = h.dead && h.down > 0 ? (mine ? `Up in ${Math.ceil(h.down)}` : `Help ${p.name}!`) : mine ? "" : p.name;
    if (text) { v.name = nameLabel(text, h.dead ? "#ff8a70" : Scene.colorOf(p.id), 17); v.name.y = v.tag.y - 8; box.addChild(v.name); }
    if (h.dead && h.down > 0) { t.roundRect(-33, -2, 66, 13, 6).fill("#2a1a12"); t.roundRect(-30, 1, 60, 7, 3).fill("#6b4a38"); if (h.help > 0) t.roundRect(-30, 1, Math.max(5, 60 * Math.min(1, h.help)), 7, 3).fill("#ffd35c"); }
    else if (!mine) { t.roundRect(-30, -2, 60, 12, 5).fill("#2a1a12"); t.roundRect(-27, 1, 54, 6, 3).fill("#6b4a38"); if (part > 0) t.roundRect(-27, 1, Math.max(4, 54 * Math.min(1, part)), 6, 3).fill("#7fd257"); }
  }
  /** What raiders did to a hero stands above the head, large enough to see it in a crowd: friends should notice it at once. */
  private paintAils(v: { figure: HeroFigure; tag: Graphics; ails?: Pile }, p: Player, dt: number) {
    const h = p.hero, list = h.dead ? [] : ailsOf(h); if (!list.length) { if (v.ails?.visible) v.ails.done(); return; }
    const mine = p === this.game.me, size = (mine ? 0.8 : 1.15) * letters; if (!v.ails) { v.ails = new Pile(this.fx.marks.all); v.figure.box.addChild(v.ails); }
    list.forEach((a, i) => v.ails!.put(`ail${a.id}`, (i - (list.length - 1) / 2) * 42 * size, v.tag.y - (mine ? 14 : 30) - 24 * size + (this.calm ? 0 : Math.sin(this.time * 6 + i) * 4), size));
    if (h.held > 0) for (const y of [-26, -46]) v.ails.put("rope", 0, y, 0.72);
    v.ails.done(); if (h.poison > 0 && !this.calm && !this.bitsOff && Math.random() < dt * 5) this.fx.spray("drop", h.x, h.y, "#8fd23f", 1, 50);
  }
  /** While there are tears in the eyes only what is close can be seen well. */
  private veil: Sprite | null = null;
  private paintVeil(dt: number, z: number) {
    const h = this.game.hero, to = h.dark > 0 && !h.dead ? 0.93 : 0; if (!to && !this.veil?.visible) return;
    if (!this.veil) { const n = 400, c = document.createElement("canvas"); c.width = c.height = n * 2; const g = c.getContext("2d")!, r = g.createRadialGradient(n, n, 0, n, n, n); r.addColorStop(0.075, "#1a223800"); r.addColorStop(0.12, "#1a2238"); r.addColorStop(1, "#1a2238"); g.fillStyle = r; g.fillRect(0, 0, n * 2, n * 2); this.veil = new Sprite(Texture.from(c)); this.veil.anchor.set(0.5); this.veil.alpha = 0; this.app.stage.addChild(this.veil); }
    const s = this.veil, wide = (TEAM.darkSee * TX * 1.414 * z) / 0.1; s.alpha += (to - s.alpha) * Math.min(1, dt * 6); s.visible = s.alpha > 0.02; s.width = wide * 2; s.height = wide * 1.35; s.position.set(this.world.x + sx(h.x, h.y) * z, this.world.y + (sy(h.x, h.y) - 30) * z);
  }
  private night() { return !!ACTS[this.act]!.theme.night && !!this.game.stage; }
  private clear() {
    for (const p of this.propViews) p.s.destroy(); this.fx.clear(); this.shadows.removeChildren().forEach(c => c.destroy()); this.fires = [];
    for (const s of this.chunks.values()) this.dropPart(s); this.chunks.clear();
    this.things.removeChildren().forEach(c => c.destroy({ children: true })); this.lights.removeChildren().forEach(c => c.destroy());
    for (const { t } of this.textures.values()) t.destroy(true); this.textures.clear();
    this.heroes.clear(); this.own.clear(); this.ropes?.done(); this.friends.clear(); this.banners.clear(); this.air.clear(); this.figures.clear(); this.drops.clear(); this.shots.clear(); this.objects.clear(); this.propViews = []; this.homes = -1; this.beds = []; for (const p of this.pits) p.hole.destroy(); this.pits = [];
  }
  private draw(key: string, make: () => S.Drawing, size = 1): Sprite {
    if (!this.textures.has(key)) { const d = make(); this.textures.set(key, { d, t: Texture.from(d.canvas) }); }
    const { t, d } = this.textures.get(key)!, s = new Sprite(t); s.anchor.set(d.ax, d.ay); s.scale.set(size / d.scale); return s;
  }
  private shadow(x: number, y: number, r: number) { const s = new Sprite(this.shadowTex); s.anchor.set(0.5); s.scale.set((r * 2.5) / 128, (r * 2.3) / 128); s.position.set(sx(x, y) + r * 0.14, sy(x, y) + r * 0.06); return s; }
  /** A shadow lies on the ground in the shape of what throws it. owner: it goes when that goes. */
  private lay(s: Sprite, owner?: Container) { s.tint = "#1c1034"; s.alpha = this.sunk; owner?.once("destroyed", () => { if (!s.destroyed) s.destroy(); }); return s; }
  private throwOf(s: Sprite, x: number, y: number, size: number, side: number, lean: number, up: number) { s.scale.set(size * side, size * LONG); s.skew.x = LEAN + lean * side; s.position.set(x + up * SUN.x, y - up * SUN.y - 2); }
  /** The shadow of a picture that stands still. */
  private shapeOf(s: Sprite, x: number, y: number) { const c = this.lay(new Sprite(s.texture)); c.anchor.copyFrom(s.anchor); this.throwOf(c, x, y, Math.abs(s.scale.y), Math.sign(s.scale.x) || 1, 0, 0); return this.shadows.addChild(c); }
  private prop(p: Prop) {
    const t = this.theme;
    let s: Sprite;
    if (p.type === "house" || p.type === "tent" || p.type === "gate") { const a = sheet({ house: "hub-armory", tent: "hub-team", gate: "hub-gate" }[p.type]); s = new Sprite(a.frames[0]); s.anchor.set(0.5, 0.86); s.scale.set(270 / a.tall); }
    else {
      // a bush has no look of its own: its place decides
      const look = p.type === "bush" ? Math.floor(Math.abs(Math.sin(p.x * 7.3 + p.y * 41.7)) * 30) : p.look, make = ({ dry: O.drawDry, pool: () => O.drawPool(p.look, t) } as Partial<Record<Prop["type"], () => S.Drawing>>)[p.type] ?? (() => (isBuilding(p.type) ? O.drawBuilding(p.type, p.look, t) : drawProp(p.type, t, look)));
      s = this.draw(p.type === "dry" ? "dry" : lookOf(t, p.type, look) ?? `${p.type}${look}`, make, p.size); if (p.type === "tree" && p.look === 2) s.scale.x *= -1;
      if ((p.type === "lamp" || p.type === "fire") && this.shade.visible) this.light(p.x, p.y, p.type === "fire" ? 1.5 : 1.1); if (p.type === "fire") this.fires.push(p);
    }
    const small = ["wall", "fence", "hut", "tower", "stall", "hedge", "crate", "fountain", "reeds", "flowers", "crop", "spikes", "vent"].includes(p.type); s.position.set(sx(p.x, p.y), sy(p.x, p.y) + (small ? 0 : 8)); s.zIndex = p.type === "spikes" || p.type === "vent" ? -1e6 : s.y; const flat = p.type === "dry" || p.type === "pool"; if (p.type === "dry") s.alpha = (1 - p.look / OASIS_FULL) ** 0.8;
    if (["tree", "bush", "flowers", "reeds", "hedge", "rock"].includes(p.type)) s.tint = [0xffffff, 0xf3ffe2, 0xfff1d8, 0xe6f2e6][Math.floor(Math.abs(Math.sin(p.x * 12.9 + p.y * 78.2)) * 4) % 4]!;
    const wide = (S.SHADOWS[p.type] ?? 0) * p.size, dark = wide ? [this.shadows.addChild(this.shadow(p.x, p.y, wide * 0.86))] : []; if (wide && p.type !== "tent" && p.type !== "fire") dark.push(this.shapeOf(s, s.x, s.y));
    // flat on the ground, below every shadow; part of it is nearly always on the screen
    if (flat) { this.beds.push(s); this.shadows.addChildAt(s, this.beds.length - 1); return; }
    this.propViews.push({ s, x: p.x, y: p.y, dark, sway: { tree: 0.022, reeds: 0.07, flowers: 0.05, crop: 0.05, banner: 0.03, bush: 0.02 }[p.type as string] ?? 0, tall: s.height > 100 });
  }
  /** What stands on the places of the camp now. Everyone in a party sees their own village. */
  village() {
    if (this.game.stage) return; for (const v of this.propViews.splice(this.homes < 0 ? this.propViews.length : this.homes)) { v.s.destroy(); for (const d of v.dark) d.destroy(); }
    for (const s of this.beds.splice(0)) s.destroy(); this.homes = this.propViews.length; for (const p of [...villageProps(this.game.profile), ...oasisProps(this.game.profile)]) this.prop(p); for (const { id } of BUILDINGS) this.repaint(id); for (const { id } of PEOPLE) this.repaint(id);
  }
  private homes = -1; private beds: Sprite[] = [];
  /** Something new stands in the oasis: dust and leaves fly up around it. */
  raised(id: BuildId) { const { x, y } = BUILD_AT[id]; this.village(); for (let i = 0; i < 10; i++) this.fx.dust(x + Math.cos(i * 0.63) * 1.7, y + Math.sin(i * 0.63) * 1.7, 4, "#f3e2bd", 1); this.fx.chips(x, y, "#c08a4c", 26, 1.2, 60); this.fx.chips(x, y, "#8fd66f", 22, 1.2, 90); this.fx.sparks(x, y, "#ffd35c", 30); }
  private light(x: number, y: number, size: number) { const l = new Sprite(this.lamp); l.anchor.set(0.5); l.blendMode = "add"; /** By day a lamp must not wash out who fights beside it. */ l.alpha = this.night() ? 1 : 0.45; l.scale.set(size * 2.2, size * 1.5); (l as Sprite & { at: [number, number] }).at = [x, y]; this.lights.addChild(l); return l; }
  private thing(t: Thing) {
    const box = new Container(); box.position.set(sx(t.x, t.y), sy(t.x, t.y)); box.zIndex = box.y + 1; this.things.addChild(box); const wide = { jar: 20, pile: 40, keg: 24, chest: 42, wordchest: 42, pick: 38, keeper: 32, teller: 32, merchant: 34, guide: 32, lost: 32, ware: 26, sign: 24, well: 50, cage: 50, trader: 34, cook: 34, units: 34 }[t.type as string]; if (wide) this.shadows.addChild(this.shadow(t.x, t.y, wide));
    const person = (key: string, size: number, text?: string, ar = "") => { const a = sheet(key), s = new Sprite(a.frames[0]); s.anchor.set(a.ax, a.ay); s.scale.set((size * TALL) / a.tall); box.addChild(s); if (text) box.addChild(signOf(text, ar, "#fff3cf", 17, -size * TALL - 8)); return s; };
    /** Has a question for the player. */
    const asks = (y: number, x = 0) => { if (this.game.stage || !wantsTalk(this.game.profile, t.type as PersonId)) return; const l = label("؟", "#8fe07a", 34); l.position.set(x, y); box.addChild(l); };
    const cast = ["jar", "pile", "keg", "chest", "wordchest", "sign", "well", "cage", "exit", "key", "keeper", "teller", "pick", "merchant", "guide", "lost", "ware", "trader", "cook", "units"].includes(t.type) ? this.lay(new Sprite(), box) : null; if (cast) this.shadows.addChild(cast);
    const paint = () => {
      draw(); const s = box.children[0]; if (!cast) return; cast.visible = s instanceof Sprite; if (s instanceof Sprite) { cast.texture = s.texture; cast.anchor.copyFrom(s.anchor); this.throwOf(cast, box.x, box.y, Math.abs(s.scale.y), 1, 0, 0); }
    };
    const draw = () => {
      box.removeChildren().forEach(c => c.destroy({ children: true }));
      if (t.type === "jar") { if (!t.used) box.addChild(this.draw("jar", S.drawJar, 0.85)); }
      else if (t.type === "pile") { if (!t.used) box.addChild(this.draw("pile", O.drawPile)); }
      else if (isBuilding(t.type)) { const p = this.game.profile, b = buildingById(t.type), n = builtLevel(p, t.type), ready = canRaise(p, t.type); box.addChild(this.draw(`post${ready}`, () => S.drawSign(!ready, ready ? "!" : "ب"), 0.7)); box.addChild(signOf(b.name, b.ar, n ? "#fff3cf" : "#e6d3a8", 16, -82)); }
      else if (t.type === "keg") { if (!t.used || this.lit.has(t)) box.addChild(this.draw("keg", S.drawKeg, 0.95)); }
      else if (t.type === "chest" || t.type === "wordchest") box.addChild(this.draw(`${t.type}${t.used}`, () => S.drawChest(t.used, t.type === "wordchest"), 0.95));
      else if (t.type === "sign") box.addChild(this.draw(`sign${t.used}`, () => S.drawSign(t.used), 0.9));
      else if (t.type === "well") box.addChild(this.draw(`well${t.used}`, () => S.drawWell(t.used)));
      else if (t.type === "cage") { box.addChild(this.draw("cage0", () => S.drawCage(false))); person("trader", 1); if (!t.used) box.addChild(this.draw("cage1", () => S.drawCage(true))); }
      else if (t.type === "key") { if (!t.used) box.addChild(this.draw(`key${t.lock}`, () => S.drawKey(t.lock === "gold"), 0.9)); }
      else if (t.type === "door") { const wide = t.shuts?.length ?? 3; box.addChild(this.draw(`door${t.lock}${t.alongX}${wide}${t.used}`, () => S.drawDoor(t.lock === "gold", !!t.alongX, wide, t.used))); }
      else if (t.type === "gatekeep" || t.type === "fork") { const wide = t.shuts?.length ?? 3; box.addChild(this.draw(`gatekeep${t.alongX}${wide}${t.used}`, () => S.drawDoor("keeper", !!t.alongX, wide, t.used))); }
      else if (t.type === "pick") { const h = hueById(t.pick!.hue); box.addChild(this.draw(`pick${h.id}${t.used}`, () => S.drawPick(h.wood, h.shade, t.used), t.pick!.big ? 1.12 : 0.72)); }
      else if (t.type === "keeper" || t.type === "teller") { person(t.type === "keeper" ? "u_crossbow" : "u_falconer", 1.05, t.type === "keeper" ? "Gatekeeper" : "Treasure keeper", t.type === "keeper" ? "حَارِسُ الْبَاب" : "حَارِسُ الْكَنْز"); if (!t.used) { const l = label("؟", "#8fe07a", 34); l.y = -1.05 * TALL - 30 - lift(17); box.addChild(l); } }
      else if (t.type === "guide") { person(GUIDE.art, 1.05, GUIDE.name, GUIDE.ar); if (!t.used) { const l = label("؟", "#8fe07a", 34); l.y = -1.05 * TALL - 30 - lift(17); box.addChild(l); } }
      else if (t.type === "lost") { if (!t.used) { person(LOST.art, 1.05, LOST.name, LOST.ar); const l = label("؟", "#8fe07a", 34); l.y = -1.05 * TALL - 30 - lift(17); box.addChild(l); } }
      else if (t.type === "ware") { if (!t.used && this.game.held !== t.ware) box.addChild(this.draw(`ware${t.ware}`, () => S.drawWare(t.ware!), 0.85)); }
      else if (t.type === "merchant") { person("trader", 1.05, "Merchant", "بَائِع"); const l = label("؟", "#ffd35c", 34); l.y = -1.05 * TALL - 30 - lift(17); box.addChild(l); }
      else if (t.type === "exit") { const open = this.game.goal.done; box.addChild(this.draw(`exit${open}`, () => S.drawExit(open))); }
      else if (t.type === "trader") { person("trader", 1.05, "Trader", personById("trader").ar); asks(-1.05 * TALL - 30 - lift(17)); } else if (t.type === "cook") { person("cook", 1.05, "Cook: words", `${personById("cook").ar}: كَلِمَات`); asks(-1.05 * TALL - 30 - lift(17)); } else if (t.type === "units") person("u_crossbow", 1, "Companions", "رِفَاق");
      else if (t.type === "farm" || t.type === "wood" || t.type === "school" || t.type === "stable") {
        const p = this.game.profile, plot = plotById(t.type); if (!lives(p, t.type)) { box.addChild(signOf("Empty place", "مَكَانٌ فَارِغ", "#e6d3a8", 15, -30)); return; }
        person("trader", 1, plot.who, plot.whoAr); if (waits(p, t.type)) { const l = label("!", "#ffe14a", 34); l.y = -TALL - 30 - lift(17); box.addChild(l); } else asks(-TALL - 30 - lift(17));
      }
      else { const place = t.type as "smith" | "camp" | "travel", y = place === "travel" ? -190 : -176, x = { smith: 26, camp: -26, travel: 0 }[place]; box.zIndex += 200; box.addChild(signOf({ smith: "Smithy", camp: "Hero tent", travel: "Travel" }[place], { smith: "دُكَّانُ الْحَدَّاد", camp: "خَيْمَةُ الْبَطَل", travel: "سَفَر" }[place], "#fff3cf", 19, y, x)); if (place === "smith") asks(y - 26 - lift(19), x); }
    };
    paint(); this.objects.set(t, { box, paint });
  }
  /** Kegs that burn and have not burst yet. */ private lit = new Set<Thing>();
  repaint(type?: Thing["type"]) { for (const [t, o] of this.objects) if (!type || t.type === type) o.paint(); }
  private figure(art: Sheet, size: number): Figure {
    const box = new Container(), body = new Sprite(art.frames[0]), flash = new Sprite(art.frames[0]); body.anchor.set(art.ax, art.ay); flash.anchor.set(art.ax, art.ay); flash.blendMode = "add"; flash.visible = false; box.addChild(this.shadow(0, 0, 24 + size * 14), body, flash); const cast = this.lay(new Sprite(art.frames[0]), box); cast.anchor.set(art.ax, art.ay); this.shadows.addChild(cast); this.things.addChild(box);
    const bar = new Graphics(); bar.y = -size * TALL - 14; box.addChild(bar);
    return { box, cast, body, flash, bar, label: null, art, scale: (size * TALL) / art.tall, phase: Math.random() * 6, lean: 0, squash: 0, hop: 0, shown: -1 };
  }
  /** Sets the pose. pose: 0 standing, 1 second idle, 2 wind-up, 3 strike (figures with one picture lean instead). */
  private pose(f: Figure, x: number, y: number, face: number, moving: boolean, pose: number, dt: number, o: { speed?: number; flash?: boolean; tint?: number; /** Slowed. */ blue?: boolean; dizzy?: boolean }) {
    const near = Math.min(1, dt * 16), many = f.art.frames.length > 1;
    f.phase += dt * (moving ? 11 * (o.speed ?? 1) : 2.6);
    // walking is a hop on alternating feet: the whole body tips, stretches and lands
    const step = Math.sin(f.phase), hop = moving ? Math.abs(step) * 9 : 0, breath = moving ? 0 : Math.sin(f.phase) * 0.018;
    let lean = moving ? step * 0.07 + 0.07 : 0, squash = moving ? (Math.abs(step) - 0.5) * 0.09 : breath, dx = 0;
    if (pose === 2) { lean = many ? -0.06 : -0.26; squash = -0.09; dx = -7; } else if (pose === 3) { lean = many ? 0.08 : 0.38; squash = 0.07; dx = 13; }
    // stunned: it hangs its head, sinks together and sways from foot to foot
    if (o.dizzy) { lean = 0.12 + (this.calm ? 0 : Math.sin(this.time * 4.6 + f.phase * 0.1) * 0.2); squash = -0.13; dx = 0; }
    f.lean += (lean - f.lean) * (pose === 3 ? Math.min(1, near * 1.8) : near); f.squash += (squash - f.squash) * near; f.hop += (hop - f.hop) * Math.min(1, near * 1.5);
    const frame = many ? f.art.frames[pose === 0 ? (moving ? 0 : Math.sin(f.phase * 0.5) > 0.75 ? 1 : 0) : pose]! : f.art.frames[0]!, side = face, look = (o.blue && f.art.blue[f.art.frames.indexOf(frame)]) || frame;
    for (const s of [f.body, f.flash]) { if (s.texture !== look) s.texture = look; s.rotation = f.lean * side; s.scale.set(f.scale * side * (1 - f.squash * 0.8), f.scale * (1 + f.squash)); s.position.set(dx * side, -f.hop); }
    f.flash.visible = !!o.flash; if (o.flash) f.flash.alpha = 0.85; f.body.tint = o.tint ?? 0xffffff;
    f.box.position.set(sx(x, y), sy(x, y)); f.box.zIndex = f.box.y;
    if (f.cast.texture !== frame) f.cast.texture = frame; this.throwOf(f.cast, f.box.x, f.box.y, f.scale * (1 + f.squash), side, f.lean, f.hop);
  }

  private atDesk = !isTouch();
  /** How far away the camera is. A phone and a computer stand further back than their size asks for, to see what comes; a tablet does not. */
  private lookFrom(width: number, height: number) {
    const phone = Math.min(width, height) < 480, back = phone ? 0.8 : this.atDesk ? 0.85 : 1; this.zoom = Math.max(0.6, Math.min(1.25, width / 640, height / 620)) * back; letters = this.fx.letters = textSize() / back;
  }
  /** A phone that cannot keep up gets a slightly softer picture. When that does not make it faster, the sharp one comes back. */
  private speed = { time: 0, n: 0, was: 0, sharp: 0, done: false };
  private keepUp(dt: number) {
    const s = this.speed; if (s.done || dt <= 0 || document.hidden) return; s.time += dt; if (++s.n < 120) return; const mean = s.time / s.n, { renderer, screen } = this.app, now = renderer.resolution; s.time = s.n = 0;
    const set = (r: number) => renderer.resize(screen.width, screen.height, r);
    if (s.was && mean > s.was * 0.9) { set(s.sharp); s.done = true; return; }
    if (mean > 1 / 42 && now > 1.05) { s.was = mean; s.sharp = now; set(Math.max(1, now * 0.75)); } else { s.was = 0; if (now <= 1.05) s.done = true; }
  }
  /** The leader of this fight, while he is awake. Then every text in the world gets its own place, and what matters less is left out. */
  private get leader() { return this.game.foes.find(f => f.boss && !f.gone && f.state !== "sleep"); }
  /** How far the name of the leader, his question and the messages reach down from the top, in pixels of the screen. */ covered = 0;
  /** 1: a leader asks something, 0.5: he fights. His name and the question stand at the top, so the hero moves down a little. */ private asked = 0;
  /** The part of the world on the screen, in pixels of the drawings. */
  private view() {
    const { width, height } = this.app.screen; this.lookFrom(width, height); const z = this.zoom;
    /** On an upright phone the hero stands higher: thumbs and buttons cover the lower part. */ const mid = height > width * 1.3 ? 0.42 + this.asked * 0.09 : 0.47 + this.asked * (height < 480 ? 0.15 : 0.06);
    return { width, height, mid, left: this.camX - width / 2 / z, right: this.camX + width / 2 / z, top: this.camY - (height * mid) / z, bottom: this.camY + (height * (1 - mid)) / z };
  }
  /** Draws the state of the game. alpha time dt is real time, so effects go on during a pause. */
  render(dt: number) {
    const g = this.game, h = g.hero; this.time += dt; this.keepUp(dt); this.asked += ((g.lure?.open ? 1 : this.leader ? 0.5 : 0) - this.asked) * Math.min(1, dt * 6);
    const hx = sx(h.x, h.y), hy = sy(h.x, h.y) - 30, follow = Math.min(1, dt * 9); this.camX += (hx - this.camX) * follow; this.camY += (hy - this.camY) * follow;
    const v = this.view(), { width, height, mid } = v, z = this.zoom, leader = this.leader; this.fx.ceiling = leader ? v.top + (this.covered + 4) / z : null;
    this.shake = Math.max(0, this.shake - dt * 28); const sh = this.shaking ? this.shake : 0, ox = (Math.random() - 0.5) * sh, oy = (Math.random() - 0.5) * sh;
    this.world.scale.set(z); this.world.position.set(Math.round(width / 2 - this.camX * z + ox), Math.round(height * mid - this.camY * z + oy));
    this.shade.width = width; this.shade.height = height;
    const left = v.left - 80, right = v.right + 80, top = v.top - 60, bottom = v.bottom + 200;
    this.paintGround(v.left, v.right, v.top, v.bottom + 10);
    const seen = (x: number, y: number) => { const px = sx(x, y), py = sy(x, y); return px > left && px < right && py > top && py < bottom; };
    // what is far away is not in the list at all: the list is sorted anew in every picture
    for (const p of this.propViews) {
      const on = seen(p.x, p.y); if (on !== !!p.s.parent) { if (on) this.things.addChild(p.s); else p.s.removeFromParent(); for (const d of p.dark) d.visible = on; } if (!on) continue;
      if (p.sway) p.s.skew.x = Math.sin(this.time * 1.5 + p.x * 0.7 + p.y * 0.4) * p.sway; if (p.tall) { const dx = Math.abs(p.s.x - hx), dy = p.s.y - hy; p.s.alpha = dx < 62 && dy > 34 && dy < 190 ? 0.45 : 1; }
    }
    for (const [t, o] of this.objects) { o.box.visible = seen(t.x, t.y); if (t.type === "exit") o.box.alpha = Math.abs(o.box.x - hx) < 95 && o.box.y - hy > 30 && o.box.y - hy < 215 ? 0.5 : 1; }

    this.paintPits(dt); for (const p of g.players) this.paintMate(p, dt);
    for (const [id, v] of this.heroes) if (!g.players.some(p => p.id === id)) { v.figure.box.destroy({ children: true }); this.heroes.delete(id); }

    for (const f of g.foes) {
      let v = this.figures.get(f.id);
      if (!v) {
        // a picture that is missing is fetched, and never stops the rest of the screen
        const key = pictureOfFoe(f), art = sheet(key); if (!art) { loadSheet(key).catch(() => {}); continue; }
        v = this.figure(art, f.size); this.figures.set(f.id, v);
      }
      const down = f.act === "down"; v.box.visible = seen(f.x, f.y) && (!f.hidden || down); if (f.hidden && !down && seen(f.x, f.y) && Math.random() < dt * 34) { this.fx.dust(f.x + (Math.random() - 0.5) * 0.5, f.y + (Math.random() - 0.5) * 0.5, 2, this.theme.floor2, f.size * 0.9); this.fx.chips(f.x, f.y, this.theme.cliff, 1, 0.8, 4); } if (!v.box.visible) continue;
      this.pose(v, f.x, f.y, f.face, f.moving, f.state === "wind" ? 2 : f.state === "dash" || (f.state === "rest" && f.t > f.def.rest - 0.22 && f.def.ai !== "shoot") ? 3 : 0, dt, { speed: (f.speed / 2.8) * (1 - f.slow * 0.7), flash: f.flash > 0, dizzy: down || f.stun > 0 || isSoft(g, f), blue: f.slow > 0, tint: f.burnTime > 0 ? 0xffd8b0 : f.angry ? 0xffc8b4 : isSoft(g, f) && g.lure!.kind === "camel" ? 0xb8dcff : f.boss?.id === "boss4" && f.bare ? 0xe8d8ff : 0xffffff });
      this.trick(v, f, dt);
      if (f.sack && !v.sack) { v.sack = this.draw("sack", S.drawSack, 0.95); v.box.addChild(v.sack); }
      if (v.sack) { v.sack.position.set(-24 * f.face, -f.size * TALL * 0.28 - v.hop); if (f.moving && Math.random() < 0.12) this.fx.sparks(f.x, f.y, "#ffd35c", 1, 60); }
      if (f.state === "sleep" && !f.boss) v.body.y += Math.sin(v.phase) * 1.5;
      this.pins(v, f); this.markOf(v, f, dt);
      this.bar(v, f);
    }
    const alive = new Set(g.foes.map(f => f.id)); for (const [id, v] of this.figures) if (!alive.has(id)) { v.box.destroy({ children: true }); this.figures.delete(id); }
    const here = new Set<string>(); for (const p of g.players) if (!p.away) for (const a of p.allies) { const k = `${p.id}.${a.kind.id}${a.guest ? "+" : ""}`; here.add(k); this.friend(a, k, dt); }
    for (const [k, v] of this.friends) if (!here.has(k)) { v.box.destroy({ children: true }); this.friends.delete(k); }
    for (const all of [this.figures, this.friends]) for (const v of all.values()) v.cast.visible = v.box.visible;
    this.paintRopes(); this.marked = this.marking; this.marking = 0; this.bitsOff = this.marked > 10 || (this.speed.done && this.app.renderer.resolution < Math.min(2, window.devicePixelRatio || 1) - 0.01);
    this.paintAreas(); this.paintBees(); this.paintDrops(); this.paintShots();
    if (!h.dead) { if (h.oily > 0 && Math.random() < dt * 22) this.fx.sparks(h.x, h.y, Math.random() < 0.5 ? "#ffb04a" : "#ff7a2c", 1, 110); if (h.quick > 0 && Math.random() < dt * 9) this.fx.sparks(h.x, h.y, "#ffe9c0", 1, 120); if (h.swift > 0 && h.moving && Math.random() < dt * 45) this.fx.dust(h.x, h.y, 2, "#e6cfa0", 0.9); }
    this.fx.step(dt);
    for (const f of this.fires) if (seen(f.x, f.y) && Math.random() < dt * 9) this.fx.sparks(f.x, f.y, Math.random() < 0.5 ? "#ffb04a" : "#ff7a2c", 1, 120);
    const around = g.stage?.mood.around === "water"; this.mood.shine(this.time, left, right, top, bottom, (x, y) => { const t = tileAt(g.map, x, y); return t === 3 || (around && !t); }, this.theme.waterLight);
    this.mood.step(dt, this.time, h.health / g.sheet.health, h.dead, this.world, width, height, { x: this.camX, y: this.camY });
    for (const l of this.lights.children) { const [x, y] = (l as unknown as { at: [number, number] }).at; l.position.set(this.world.x + sx(x, y) * z, this.world.y + (sy(x, y) - 50) * z); }
    if (this.shade.visible && !this.lights.children.some(l => l.label === "hero")) this.light(h.x, h.y, 1.7).label = "hero";
    const mine = this.lights.children.find(l => l.label === "hero") as (Sprite & { at: [number, number] }) | undefined; if (mine) mine.at = [h.x, h.y];
    this.paintVeil(dt, z);
    this.app.render();
  }
  /** What belongs to the trick of a leader: the pits with their boards, the things he runs into, the painted gates with their channels. */
  private pits: { hole: Container; board: Container; key: string }[] = [];
  /** Shows which thing or gate the question is about. */
  private pointer?: Graphics;
  private camel?: { box: Container; body: Sprite; at: { x: number; y: number }; pour: Graphics };
  private paintPits(dt: number) {
    const l = this.game.lure, h = this.game.hero; if (!l) return; const hx = sx(h.x, h.y), hy = sy(h.x, h.y);
    if (l.pal) this.paintCamel(l.pal, dt); if (l.kind !== "pit") {
      const it = l.pits[l.item]; if (it) {
        const a = (this.pointer ??= this.things.addChild(new Graphics().poly([-24, -34, 24, -34, 24, -30, 0, 4, -24, -30]).fill("#ffd35c").stroke({ width: 6, color: "#2a1a12", join: "round" })));
        a.position.set(sx(it.x, it.y), sy(it.x, it.y) - 176 - Math.abs(Math.sin(this.time * 4)) * 16); a.zIndex = sy(it.x, it.y) + 400; a.visible = l.phase === "talk";
      }
      l.pits.forEach((p, i) => {
        const wet = l.kind === "gate" && l.item === i && l.phase !== "talk", key = `${p.ar}${l.she}${wet}`, was = this.pits[i], dy = (was?.board.y ?? 0) - hy;
        if (was) was.board.alpha = Math.abs(was.board.x - hx) < 60 && dy > 0 && dy < 130 ? 0.55 : 1;
        if (was?.key === key) return; if (was) { was.hole.destroy({ children: true }); was.board.destroy({ children: true }); if (wet) this.fx.sparks(p.x, p.y, "#8fe0ff", 24); }
        const hole = l.kind === "gate" ? this.channel(p, wet) : new Container(), board = new Container(); this.world.addChildAt(hole, this.world.getChildIndex(this.shadows)); board.position.set(sx(p.x, p.y), sy(p.x, p.y)); board.zIndex = board.y;
        board.addChild(l.kind === "gate" ? this.draw(`gate${p.ar}${l.she}${wet}`, () => S.drawGate(COLOURS[p.ar]!.paint, l.she, wet)) : this.draw(`crash${p.ar}`, () => S.drawCrash(p.ar))); this.things.addChild(board); this.pits[i] = { hole, board, key };
      }); return;
    }
    l.pits.forEach((p, i) => {
      const state = l.phase === "stuck" && l.item === i ? "open" : p.shut ? "shut" : "set", key = `${state}${p.ar}`, was = this.pits[i], dy = (was?.board.y ?? 0) - hy;
      // whoever stands behind a board is still seen
      if (was) was.board.alpha = Math.abs(was.board.x - hx) < 40 && dy > 0 && dy < 110 ? 0.6 : 1;
      if (was?.key === key) return; if (was) { was.hole.destroy(); was.board.destroy({ children: true }); this.fx.dust(p.x, p.y, 8, "#f3e2bd", 1.3); }
      const hole = this.draw(`pit${state}`, () => S.drawPit(state)); hole.position.set(sx(p.x, p.y), sy(p.x, p.y)); this.world.addChildAt(hole, this.world.getChildIndex(this.shadows));
      const board = new Container(); board.position.set(sx(p.x, p.y) - 72, sy(p.x, p.y) - 22); board.zIndex = board.y; board.addChild(this.draw("board", S.drawBoard)); board.visible = state !== "shut";
      const pic = new Sprite(); pic.anchor.set(0.5); pic.scale.set(0.38); pic.position.set(0, -78); board.addChild(pic); void this.signed(wordOf(p.ar)?.pic ?? "").then(t => { if (t && !pic.destroyed) pic.texture = t; }); this.things.addChild(board); this.pits[i] = { hole, board, key };
    });
  }
  /** The drawing for a word on a board. */
  private async signed(pic: string): Promise<Texture | null> {
    const key = `sign${pic}`, url = signUrl(pic); if (!url) { console.warn(`No drawing for ${pic}`); return null; }
    if (!this.icons.has(key)) { const i = new Image(); i.src = url; try { await i.decode(); } catch { console.warn(`The drawing for ${pic} did not load`); return null; } if (!this.icons.has(key)) this.icons.set(key, Texture.from(i)); }
    return this.icons.get(key)!;
  }
  /** The bed from a gate to the middle of the room, dry or with water. */
  private channel(p: { x: number; y: number }, wet: boolean) {
    const e = streamOf(this.game, p), g = new Graphics(), line = (w: number, color: string, alpha = 1) => g.moveTo(sx(p.x, p.y), sy(p.x, p.y)).lineTo(sx(e.x, e.y), sy(e.x, e.y)).stroke({ width: w, color, alpha, cap: "round" });
    line(84, "#2a1a12"); line(74, "#b9a88c"); line(56, wet ? "#1f86ad" : "#7a5f45"); line(wet ? 44 : 40, wet ? "#46b8d6" : "#8f7355"); if (wet) line(10, "#d6f6ff", 0.7); return g;
  }
  /** The camel with the water: it bobs while it walks, and pours over a leader who is too hot. */
  private paintCamel(p: { x: number; y: number }, dt: number) {
    const l = this.game.lure!; if (!this.camel) {
      const a = sheet("camel"), box = new Container(), body = new Sprite(a.frames[0]), pour = new Graphics(); body.anchor.set(a.ax, a.ay); body.scale.set((1.2 * TALL) / a.tall); const jar = this.draw("camel jar", () => S.drawJug()); jar.position.set(0, -0.84 * TALL);
      box.addChild(body, jar); this.things.addChild(box, pour); this.camel = { box, body, at: { ...p }, pour };
    }
    const c = this.camel, dx = p.x - c.at.x, dy = p.y - c.at.y, d = Math.hypot(dx, dy), k = d > 5 ? 1 : Math.min(1, dt * 14), walks = d > 0.02; c.at.x += dx * k; c.at.y += dy * k; if (Math.abs(dx - dy) > 0.02) c.body.scale.x = Math.abs(c.body.scale.x) * (dx - dy > 0 ? 1 : -1);
    c.body.y = walks ? -Math.abs(Math.sin(this.time * 11)) * 9 : 0; c.body.rotation = walks ? Math.sin(this.time * 11) * 0.05 : 0; c.box.position.set(sx(c.at.x, c.at.y), sy(c.at.x, c.at.y)); c.box.zIndex = c.box.y;
    const boss = this.game.foes.find(f => f.boss && !f.gone), wet = l.phase === "stuck" && !!boss; c.pour.clear(); if (wet && this.poured < 1.2) {
      this.poured += dt; const x = c.box.x, y = c.box.y - 0.95 * TALL, bx = sx(boss.x, boss.y), by = sy(boss.x, boss.y) - boss.size * TALL * 0.8, top = Math.min(y, by) - 60;
      for (const [w, color] of [[22, "#1f86ad"], [14, "#46b8d6"], [5, "#d6f6ff"]] as const) c.pour.moveTo(x, y).quadraticCurveTo((x + bx) / 2, top, bx, by).stroke({ width: w, color, cap: "round" }); c.pour.zIndex = Math.max(c.box.y, sy(boss.x, boss.y)) + 1; if (Math.random() < dt * 30) this.fx.dust(boss.x, boss.y, 1, "#ffffff", 1.6);
    } else if (!wet) this.poured = 0;
  }
  private poured = 0;
  /** What shows the trick of a raider: a rolling body, skins that fall off, a sack of stolen gold, a shining skin. */
  private trick(v: Figure, f: FoeState, dt: number) {
    const all = [v.body, v.flash];
    // in the pit only the upper half looks out
    const stuck = this.game.lure?.kind === "pit" && isSoft(this.game, f); if (stuck) { if (!v.mask) { v.mask = new Graphics().rect(-260, -600, 520, 606).ellipse(0, 4, 58, 26).fill("#fff"); v.box.addChild(v.mask); for (const s of all) s.mask = v.mask; } for (const s of all) s.position.y += f.size * TALL * 0.42; if (Math.random() < dt * 5) this.fx.dust(f.x, f.y, 1, "#f3e2bd", 1); }
    else if (v.mask) { for (const s of all) s.mask = null; v.mask.destroy(); v.mask = undefined; }
    if (f.state === "dash" && f.act === "roll") { v.spin = (v.spin ?? 0) + dt * 15; const up = f.size * TALL * 0.46; for (const s of all) { s.anchor.set(v.art.ax, v.art.ay - 0.46); s.rotation = v.spin * f.face; s.position.set(0, -up); } if (Math.random() < 0.4) this.fx.dust(f.x, f.y, 1, "#f3e2bd", f.size); }
    else if (v.spin) { v.spin = 0; for (const s of all) s.anchor.set(v.art.ax, v.art.ay); }
    // a hop: up and down again in the time it is in the air
    if ((f.def.trick === "hop" || f.def.trick === "hunt") && f.state === "dash") { v.air = (v.air ?? 0) + dt; const up = Math.sin(Math.min(1, v.air / 0.32) * Math.PI) * 78; for (const s of all) s.position.y -= up; v.cast.position.x += up * SUN.x; v.cast.position.y -= up * SUN.y; } else if (v.air) { v.air = 0; this.fx.dust(f.x, f.y, 5, "#f3e2bd", f.size); }
    if (f.def.trick === "layers") { const n = layersOf(f); if (v.skins && n < v.skins) { this.fx.chips(f.x, f.y, "#e3b45a", 12, 1.2, 24); this.fx.number(f.x, f.y, "Lost a layer!", "#ffe0a0", 19); } v.skins = n; const k = 0.7 + n * 0.075; for (const s of all) { s.scale.x *= k; s.scale.y *= k; } }
    if (f.loot && !f.sack) { if (!v.sack) { v.sack = this.draw("sack", S.drawSack, 0.6); v.box.addChild(v.sack); } v.sack.position.set(-20 * f.face, -f.size * TALL * 0.3 - v.hop); if (f.moving && Math.random() < 0.12) this.fx.sparks(f.x, f.y, "#ffd35c", 1, 60); }
    if (f.boss?.id === "boss4" && f.bare && Math.random() < dt * 22) this.fx.sparks(f.x + (Math.random() - 0.5) * 1.2, f.y + (Math.random() - 0.5) * 1.2, "#f4eaff", 1, 90);
  }
  /** The device asks for less movement: signs stand still and no small bits fly. */
  private calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  /** How many raiders had marks in the last picture: in a large crowd, or on a slow phone, the signs stay and the small bits are left out. */
  private marked = 0; private marking = 0; private bitsOff = false;
  private markOf(v: Figure, f: FoeState, dt: number) {
    if (!isMarked(f)) { if (v.marks && v.marks.pile.visible) paintMarks(v.marks, f, f.size * TALL, this.time, dt, this.fx, this.calm, false, "#ffffff"); return; }
    if (!v.marks) { const pile = new Pile(this.fx.marks.all); v.box.addChildAt(pile, 3); v.marks = { pile, stun: 0, fire: false, tied: false }; }
    this.marking++; v.marks.pile.x = v.art.head * v.scale * f.face; v.marks.pile.y = f.stun > 0 ? 0 : -v.hop * 0.6; paintMarks(v.marks, f, f.size * TALL, this.time, dt, this.fx, this.calm, !this.bitsOff, JUICE[f.boss ? f.boss.id : f.def.art] ?? "#ffffff");
  }
  /** Ropes between raiders that are tied together, each to the next one. */
  private ropes: Pile | null = null;
  private paintRopes() {
    const g = this.game, tied = g.foes.filter(f => f.tied > 0 && !f.gone && !f.hidden), links = g.foes.filter(f => f.state !== "sleep" && (f.twin > f.id || f.act === "hold" || (f.def.trick === "hunt" && (!g.shared || f.mark)))); if (tied.length < 2 && !links.length && !this.ropes) return; this.ropes ??= new Pile(this.fx.marks.all); if (!this.ropes.parent) this.world.addChildAt(this.ropes, this.world.getChildIndex(this.things));
    for (let i = 0; i < Math.min(tied.length, 9) - 1; i++) { const a = tied[i]!, b = tied[i + 1]!, ax = sx(a.x, a.y), ay = sy(a.x, a.y) - a.size * TALL * 0.4, dx = sx(b.x, b.y) - ax, dy = sy(b.x, b.y) - b.size * TALL * 0.4 - ay; if (Math.hypot(a.x - b.x, a.y - b.y) < 7) this.ropes.put("cord", ax + dx / 2, ay + dy / 2, 0.9, Math.atan2(dy, dx), 1, Math.hypot(dx, dy) / 60); }
    for (const f of links) {
      // the rope of a pair and of a catcher, and a red line from a hunter to the one it is after
      const o = f.twin ? g.foes.find(o => o.id === f.twin) : g.shared ? g.playerOf(f.mark)?.hero : f.act === "hold" ? g.hero : g.prey(f); if (!o) continue;
      const hunts = f.def.trick === "hunt", ax = sx(f.x, f.y), ay = sy(f.x, f.y) - f.size * TALL * 0.4, dx = sx(o.x, o.y) - ax, dy = sy(o.x, o.y) - ("def" in o ? o.size * TALL * 0.4 : 34) - ay, long = Math.hypot(dx, dy); if (long > 1100) continue;
      const s = this.ropes.put(hunts ? "streak" : "cord", ax + dx / 2, ay + dy / 2, hunts ? 0.75 : 1.15, Math.atan2(dy, dx), hunts ? 0.55 : 1, long / 60); if (hunts) s.tint = "#ff4a32";
    }
    this.ropes.done();
  }
  /** What the weapon of a player can do: bits in its own shape and colour leave it in a fight, and it shines when the next attack is a special one. */
  private paintGifts(v: { figure: HeroFigure; rind?: [Pile, Pile] }, p: Player, dt: number) {
    const h = p.hero, mine = p === this.game.me, gifts = giftsOf(p, mine), fight = !h.dead && this.game.foes.some(f => f.state !== "sleep" && !f.gone && Math.hypot(f.x - h.x, f.y - h.y) < 9), charge = fight && mine ? chargeOf(p, gifts, this.game.time) : null, own = gifts[0] ? GIFTS[gifts[0]]! : null, s = v.figure.shine, to = charge ? charge.part * (this.calm ? 0.7 : 0.72 + Math.sin(this.time * 11) * 0.18) : own && fight ? 0.22 : 0;
    s.part += (to - s.part) * Math.min(1, dt * 10); if (charge) s.color = charge.color; else if (own) s.color = own.color;
    if (fight && gifts.length && !this.calm && !this.bitsOff && h.dodge <= 0 && Math.random() < dt * (h.cast ? 15 : 6)) {
      const g = GIFTS[gifts[Math.floor(Math.random() * gifts.length)]!]!, at = v.figure.onWeapon(0.35 + Math.random() * 0.65); if (at) this.fx.bit(g.bit, at.x, at.y, g.color, (Math.random() - 0.5) * 36, g.way === "rise" ? -40 : g.way === "fall" ? 10 : -6, g.way === "rise" ? -90 : g.way === "fall" ? 210 : 0, 0.55, 0.36);
    }
    // the rind: up to four plates of melon rind around the hero, one for every 5% of health it still takes
    const plates = h.dead || h.shell <= 0 ? 0 : Math.max(1, Math.min(4, Math.ceil((h.shell / p.sheet.health) * 20 - 0.01))); if (!plates && !v.rind) return;
    if (!v.rind) { v.rind = [new Pile(this.fx.marks.all), new Pile(this.fx.marks.all)]; v.figure.box.addChildAt(v.rind[0], 1); v.figure.box.addChild(v.rind[1]); }
    for (let i = 0; i < plates; i++) { const a = [2.55, 0.6, 5.7, 3.7][i]!, front = Math.sin(a) > 0; v.rind[front ? 1 : 0].put("plate", Math.cos(a) * 40, -34 + Math.sin(a) * 15, front ? 0.8 : 0.72, Math.cos(a) * 0.16); } v.rind[0].done(); v.rind[1].done();
  }
  /** Something flies from a raider to the hero or its companions: juice that heals, or fresh breath. */
  private gain(e: Extract<GameEvent, { k: "gain" }>, who: Player) {
    const at = (o: { x: number; y: number }) => () => ({ x: sx(o.x, o.y), y: sy(o.x, o.y) - 46 }), h = who.hero, up = (o: { x: number; y: number }, color: string) => () => { if (!this.calm) this.fx.bit("plus", sx(o.x, o.y) + (Math.random() - 0.5) * 30, sy(o.x, o.y) - 62, color, 0, -50, 0, 0.45, 0.42); };
    if (e.what === "life") { for (let i = 0; i < 2; i++) this.fx.fly("drop", e.x, e.y, "#ff4f74", at(h), i ? undefined : up(h, "#7fe07a"), i * 0.07); }
    else if (e.what === "breath") this.fx.fly("wave", e.x, e.y, "#67e0cf", at(h)); else for (const a of who.allies) if (a.down <= 0) this.fx.fly("drop", e.x, e.y, "#8fe07a", at(a), up(a, "#8fe07a"));
  }
  /** Javelins that are stuck in a raider, and a small hook above the one the companions go for. */
  private pins(v: Figure, f: FoeState) {
    // cracks show how many there are
    const cracks = f.crackTime > 0 ? f.crack : 0; if ((v.cracks ?? 0) !== cracks) { v.cracks = cracks; v.crackle ??= v.box.addChild(new Graphics()); const g = v.crackle, h = f.size * TALL; g.clear(); for (let i = 0; i < cracks; i++) { const x = [-4, 12, -16][i]!, y = -h * [0.62, 0.42, 0.34][i]!; g.moveTo(x - 9, y - 14).lineTo(x + 2, y - 5).lineTo(x - 4, y + 3).lineTo(x + 8, y + 14).stroke({ color: "#2a1a12", width: 6, join: "round", cap: "round" }); g.moveTo(x - 9, y - 14).lineTo(x + 2, y - 5).lineTo(x - 4, y + 3).lineTo(x + 8, y + 14).stroke({ color: "#fff3cf", width: 2, join: "round" }); } }
    if ((v.pinned ?? 0) !== f.stuck) {
      v.pinned = f.stuck; v.pins ??= v.box.addChild(new Graphics()); const g = v.pins, h = f.size * TALL; g.clear();
      for (let i = 0; i < f.stuck; i++) { const x = i ? 12 : -10, y = -h * (i ? 0.62 : 0.48), ex = x + (i ? 40 : -42), ey = y - 34; g.moveTo(x, y).lineTo(ex, ey).stroke({ color: "#2a1a12", width: 11, cap: "round" }); g.moveTo(x, y).lineTo(ex, ey).stroke({ color: "#b98048", width: 5, cap: "round" }); g.circle(ex, ey, 7).fill("#c8372f").stroke({ color: "#2a1a12", width: 3.5 }); }
    }
    const on = this.game.me.flockTime > 0 && this.game.me.flock === f.id; if (!on && !v.flock) return;
    if (!v.flock) { const g = v.flock = v.box.addChild(new Graphics()); for (const [w, c] of [[11, "#2a1a12"], [5, "#8fd66f"]] as const) g.moveTo(-6, 16).lineTo(-6, -4).arc(2, -4, 8, Math.PI, Math.PI * 2.3).stroke({ color: c, width: w, cap: "round", join: "round" }); }
    v.flock.visible = on; v.flock.y = -f.size * TALL - (f.trait || f.sack ? 62 : 34) + Math.sin(this.time * 6) * 3;
  }
  /** A companion: the same poses as the raiders, with its stars and a green bar. */
  private friend(a: AllyState, id: string, dt: number) {
    let v = this.friends.get(id);
    if (!v) { const tag = new Graphics(); v = Object.assign(this.figure(sheet(a.kind.art), a.kind.size), { stars: 0, tag }); v.box.addChild(tag); tag.y = -a.kind.size * TALL - 20; this.friends.set(id, v); }
    /** The stars are on the buttons too: in the fight with a leader they would only be in the way. */ v.tag.visible = !this.leader;
    if (v.stars !== a.star) { v.stars = a.star; const s = v.tag; s.clear(); for (let i = 0; i < a.star; i++) { const x = (i - (a.star - 1) / 2) * 19; s.star(x, 0, 5, 13, 7).fill("#2a1a12"); s.star(x, 0, 5, 9, 4.6).fill("#ffd35c"); } }
    v.box.visible = a.down <= 0; if (a.down > 0) return;
    this.pose(v, a.x, a.y, a.face, a.moving, a.act > 0 || a.rush ? 3 : a.state === "wind" ? 2 : 0, dt, { speed: a.kind.speed / 3.4, flash: a.flash > 0, tint: a.rally > 0 ? 0xe6ffd0 : 0xffffff });
    const part = a.health / a.max, key = Math.round(part * 50); if (v.shown !== key) { v.shown = key; v.bar.clear(); if (part < 1) { v.bar.roundRect(-27, -1, 54, 11, 5).fill("#2a1a12"); v.bar.roundRect(-24, 2, Math.max(4, 48 * part), 5, 2).fill("#7fd257"); } }
  }
  private bar(v: Figure, f: FoeState) {
    const part = Math.max(0, f.health / f.max), guard = f.guard > 0 ? 1 : 0, key = Math.round(part * 60) + guard * 100;
    if ((f.trait || f.sack) && !v.label) { v.label = nameLabel(`${f.name} · ${f.def.ar}`, f.sack ? "#ffe14a" : f.captain ? "#ffb13d" : "#8fd0ff", 17); v.label.y = -f.size * TALL - 20; v.box.addChild(v.label); }
    if (v.shown === key || f.boss) return;
    v.shown = key; const b = v.bar, w = f.trait ? 84 : 52; b.clear(); if (part >= 1 && !f.trait) return;
    b.roundRect(-w / 2 - 3, -3, w + 6, 13, 6).fill("#2a1a12"); b.roundRect(-w / 2, 0, w, 7, 3).fill("#6b4a38"); if (part > 0) b.roundRect(-w / 2, 0, Math.max(5, w * part), 7, 3).fill(guard ? "#b9c6cf" : f.trait ? "#ff9d2e" : "#ef4a3c");
  }
  private dropPart(s: Sprite) { const p = s.texture.source.resource as Partial<ImageBitmap>; s.destroy({ texture: true, textureSource: true }); p.close?.(); }
  private paintGround(l: number, r: number, t: number, b: number, all = false) {
    const x0 = Math.floor(l / CHUNK), x1 = Math.floor(r / CHUNK), y0 = Math.floor(t / CHUNK), y1 = Math.floor(b / CHUNK), scale = Math.ceil(Math.min(1.5, Math.max(1, this.zoom * this.app.renderer.resolution)) * CHUNK) / CHUNK; let made = 0;
    const put = (x: number, y: number, picture: Parameters<typeof Texture.from>[0]) => { const s = new Sprite(Texture.from(picture, true)); this.warm([s.texture]); s.position.set(x * CHUNK, y * CHUNK); s.width = s.height = CHUNK + 0.5; this.floor.addChild(s); this.chunks.set(`${x},${y}`, s); };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = `${x},${y}`; if (this.chunks.has(k) || (made++ > 1 && this.chunks.size > 8 && !all)) continue; put(x, y, this.ground.draw(x, y, scale)); }
    // the parts just outside the screen are ready before the hero gets there
    const next = this.ground.take(); if (next && !this.chunks.has(`${next.x},${next.y}`)) put(next.x, next.y, next.picture); else next?.picture.close();
    if (!made && !next) search: for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (!this.chunks.has(`${x},${y}`) && !this.ground.ask(x, y, scale)) { if (++this.ahead % 5 === 0) put(x, y, this.ground.draw(x, y, scale)); break search; }
    if (this.chunks.size > 48) for (const [k, s] of this.chunks) { const [x, y] = k.split(",").map(Number) as [number, number]; if (x < x0 - 2 || x > x1 + 2 || y < y0 - 2 || y > y1 + 2) { this.dropPart(s); this.chunks.delete(k); } }
  }
  /** Places where a hit will land fill up from the inside; when the colour reaches the border, it hits. */
  private paintAreas() {
    const m = this.marks, air = this.air; if (this.inked) { m.clear(); air.clear(); } this.inked = this.game.areas.length > 0 || this.game.foes.some(f => f.def.trick === "shield" && f.guard > 0 && f.state !== "sleep"); this.hoopsUsed = 0;
    for (const a of this.game.areas) {
      if (a.look === "banner" && !this.banners.has(a)) { const b = new Graphics(); b.moveTo(0, 0).lineTo(0, -132).stroke({ color: "#2a1a12", width: 13, cap: "round" }); b.moveTo(0, 0).lineTo(0, -132).stroke({ color: "#a5713f", width: 6, cap: "round" }); b.poly([3, -130, 66, -122, 50, -102, 66, -80, 3, -76]).fill("#5c9e42").stroke({ color: "#2a1a12", width: 6, join: "round" }); b.poly([5, -98, 50, -106, 53, -98, 5, -88]).fill("#f0e2bd"); b.position.set(sx(a.x, a.y), sy(a.x, a.y)); b.zIndex = b.y; this.things.addChild(b); this.banners.set(a, b); }
      if ((a.look === "kettle" || a.look === "flag" || a.look === "catapult" || a.look === "light") && !this.banners.has(a)) {
        const b = new Container(); if (a.look === "catapult") { const arm = this.draw("arm", S.drawArm); arm.y = -58; b.addChild(arm); } b.addChild(a.look === "kettle" ? this.draw("kettle", S.drawKettle) : a.look === "light" ? lamp() : a.look === "flag" ? this.draw("flag", S.drawFlag, 1.1) : this.draw("catapult", S.drawCatapult));
        b.position.set(sx(a.x, a.y), sy(a.x, a.y)); b.zIndex = b.y; this.things.addChild(b); this.banners.set(a, b); this.fx.dust(a.x, a.y, 7);
      }
      const b = this.banners.get(a);
      // it drops into place and bounces once; the arm of the catapult goes back slowly and forward at once
      if (b && a.look !== "banner") { const q = Math.min(1, a.t / 0.25); b.scale.set(1 + (1 - q) * 0.25, 0.4 + 0.6 * q + Math.sin(q * Math.PI) * 0.25); if (a.look === "catapult") { const w = (a.t % TOOL.stoneEvery) / TOOL.stoneEvery; b.children[0]!.rotation = w < 0.12 ? -1 + (w / 0.12) * 1.9 : 0.9 - Math.min(1, (w - 0.12) / 0.7) * 1.9; } if (a.look === "flag") b.children[0]!.rotation = Math.sin(this.time * 9) * 0.05; if (a.look === "kettle" && Math.random() < 0.2) this.fx.sparks(a.x, a.y, Math.random() < 0.6 ? "#b6e88a" : "#ffb04a", 1, 130); }
      if (a.t >= a.wait) continue; const px = sx(a.x, a.y), py = sy(a.x, a.y), left = a.wait - a.t;
      if (a.look === "rock" && left < 0.45) { const h = left * 1100; air.poly([px - 34, py - h - 8, px - 20, py - h - 44, px + 14, py - h - 50, px + 36, py - h - 22, px + 24, py - h + 4, px - 12, py - h + 6]).fill("#b85e40").stroke({ color: "#2a1a12", width: 7, join: "round" }); air.poly([px + 4, py - h - 46, px + 34, py - h - 20, px + 22, py - h + 2, px + 2, py - h + 2]).fill("#873f2b"); }
      if (a.look === "fruit" && left < 0.55) { const h = left * 900, egg = this.act === 4, w = a.r > 1.5 ? 1.5 : 1, y = py - h - 26 * w; air.ellipse(px, y, 21 * w, 27 * w).fill(egg ? "#6b2f8c" : "#ffcf3f").stroke({ color: "#2a1a12", width: 6 }); air.ellipse(px - 7 * w, y - 8 * w, 5 * w, 8 * w).fill({ color: "#ffffff", alpha: 0.45 }); air.poly([px - 15 * w, y - 22 * w, px - 13 * w, y - 42 * w, px - 4 * w, y - 32 * w, px, y - 48 * w, px + 5 * w, y - 32 * w, px + 14 * w, y - 41 * w, px + 15 * w, y - 22 * w]).fill("#4f9a3f").stroke({ color: "#2a1a12", width: 5, join: "round" }); }
      if (a.look === "sprout" && left < 0.3) { const up = Math.min(1, (1 - left / 0.3) * 1.3) * 54, y = py - up; air.poly([px - 16, y + 4, px - 20, y - 24, px - 7, y - 13, px, y - 36, px + 7, y - 13, px + 20, y - 24, px + 16, y + 4]).fill("#4f9a3f").stroke({ color: "#2a1a12", width: 6, join: "round" }); air.poly([px - 19, y + 4, px - 8, y - 5, px + 8, y - 5, px + 19, y + 4, px + 13, py + 6, px - 13, py + 6]).fill("#ff8a2b").stroke({ color: "#2a1a12", width: 6, join: "round" }); air.moveTo(px - 13, y + 16).lineTo(px - 2, y + 18).stroke({ color: "#c95f14", width: 4 }); }
      if (a.look === "bolt" && left < 0.09) { const zig = [px + 40, py - 620, px - 24, py - 430, px + 22, py - 400, px - 20, py - 210, px + 20, py - 190, px, py]; for (const [w, c] of [[22, "#2a1a12"], [14, "#ffe14a"], [6, "#ffffff"]] as const) { air.moveTo(zig[0]!, zig[1]!); for (let i = 2; i < zig.length; i += 2) air.lineTo(zig[i]!, zig[i + 1]!); air.stroke({ color: c, width: w, join: "round" }); } }
    }
    for (const [a, b] of this.banners) if (a.done || !this.game.areas.includes(a)) { if (a.look === "flag" || a.look === "catapult" || a.look === "kettle") this.fx.chips(a.x, a.y, LOOK[a.look][0], 8, 1, 30); b.destroy({ children: true }); this.banners.delete(a); }
    for (const a of this.game.areas) {
      if (a.look === "bees") continue;
      const [dark, light] = a.by === "hero" && (a.look === "bolt" || a.look === "rock" || a.look === "warn") ? (["#5fb0dd", "#d6f6ff"] as const) : a.look === "juice" ? (PUDDLE[this.act] ?? LOOK.juice) : LOOK[a.look], k = a.wait ? Math.min(1, a.t / a.wait) : 1, active = a.life > 0 && a.t >= a.wait, fade = active ? Math.min(1, (a.wait + a.life - a.t) * 2) : 1;
      const pts = (part: number) => { const p: number[] = [], put = (x: number, y: number) => p.push(sx(x, y), sy(x, y)); if (a.shape === "ring") { const inner = a.r - a.width; for (let i = 0; i <= 44; i++) { const q = (i / 44) * Math.PI * 2; put(a.x + Math.cos(q) * (inner + a.width * part), a.y + Math.sin(q) * (inner + a.width * part)); } for (let i = 44; i >= 0; i--) { const q = (i / 44) * Math.PI * 2; put(a.x + Math.cos(q) * inner, a.y + Math.sin(q) * inner); } } else if (a.shape === "cone") { put(a.x, a.y); for (let i = 0; i <= 14; i++) { const an = a.angle - a.width + (2 * a.width * i) / 14; put(a.x + Math.cos(an) * a.r * part, a.y + Math.sin(an) * a.r * part); } } else { const c = Math.cos(a.angle), s = Math.sin(a.angle), w = a.width / 2, e = a.r * part; put(a.x - s * w, a.y + c * w); put(a.x + c * e - s * w, a.y + s * e + c * w); put(a.x + c * e + s * w, a.y + s * e - c * w); put(a.x + s * w, a.y - c * w); } return p; };
      if (a.shape === "circle") {
        const w = a.r * TX * 1.414, hh = a.r * TY * 1.414, px = sx(a.x, a.y), py = sy(a.x, a.y);
        if (active) { const beat = 0.94 + Math.sin(this.time * 9 + a.x) * 0.05; m.ellipse(px, py, w * beat, hh * beat).fill({ color: dark, alpha: 0.5 * fade }); m.ellipse(px, py, w * beat * 0.68, hh * beat * 0.68).fill({ color: light, alpha: 0.42 * fade }); if (a.look === "rain" || a.look === "stones") for (let i = 0; i < 9; i++) { const q = (this.time * 2.4 + i * 0.37) % 1, an = i * 2.4 + Math.floor(this.time * 2.4 + i * 0.37), d = ((i * 0.31) % 1) * 0.85, ax = px + Math.cos(an) * w * d, ay = py + Math.sin(an) * hh * d; if (a.look === "stones") { m.circle(ax + (1 - q) * 40, ay - (1 - q) * 300, 10).fill("#8d8377").stroke({ color: "#2a1a12", width: 4 }); continue; } m.moveTo(ax + (1 - q) * 40, ay - (1 - q) * 330).lineTo(ax + (1 - q) * 40 + 7, ay - (1 - q) * 330 - 46).stroke({ color: "#2a1a12", width: 9, cap: "round" }); m.moveTo(ax + (1 - q) * 40, ay - (1 - q) * 330).lineTo(ax + (1 - q) * 40 + 7, ay - (1 - q) * 330 - 46).stroke({ color: "#ffe14a", width: 4, cap: "round" }); } }
        else { m.ellipse(px, py, w, hh).fill({ color: dark, alpha: 0.24 }).stroke({ color: light, width: 3, alpha: 0.9 }); m.ellipse(px, py, w * k, hh * k).fill({ color: dark, alpha: 0.42 }); }
      } else { m.poly(pts(1)).fill({ color: dark, alpha: 0.24 }).stroke({ color: light, width: 3, alpha: 0.9, join: "round" }); m.poly(pts(k)).fill({ color: dark, alpha: 0.42 }); }
    }
    // the side a shield covers
    for (const f of this.game.foes) if (f.def.trick === "shield" && f.guard > 0 && f.state !== "sleep") { const p: number[] = [], r = f.r + 0.38; for (let i = 0; i <= 12; i++) { const a = f.look - 1.2 + (2.4 * i) / 12; p.push(sx(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r), sy(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r)); } m.poly(p, false).stroke({ color: "#2a1a12", width: 11, cap: "round", join: "round" }); m.poly(p, false).stroke({ color: "#cfdbe4", width: 6, cap: "round", join: "round" }); }
    const h = this.game.hero, told = this.game.order?.foe, aim = (told && this.game.foes.find(f => f.id === told)) || this.game.target(this.game.basic.range! + 1), at = this.mouse && this.pointAt(this.mouse.x, this.mouse.y), over = at && orderAt(this.game, at.x, at.y, true); this.overFoe = !!over;
    if (over && over.foe !== told) this.hoop(over.x, over.y, 40, "#ff6a4a", 4, 0.9); for (const p of this.game.players) if (p !== this.game.me && !p.away) this.hoop(p.hero.x, p.hero.y, 28, Scene.colorOf(p.id), p.hero.ward > 0 ? 6 : 3, 0.7);
    const beat = this.calm ? 0.9 : 0.7 + Math.sin(this.time * 9) * 0.3; for (const p of this.game.players) { const a = !p.away && !p.hero.dead && ailsOf(p.hero)[0]; if (a) this.hoop(p.hero.x, p.hero.y, 46, a.color, 6, beat); }
    for (const f of this.game.foes) { if (f.state === "sleep" || f.hidden) continue; if (f.def.trick === "keep" && f.guard > 0) this.hoop(f.x, f.y, TEAM.keepFar * TX * 1.414, "#cfe3ef", 5, 0.55); else if (f.def.trick === "mend" && f.state === "wind") this.hoop(f.x, f.y, 50, "#8fe07a", 6, beat); } this.hoop(h.x, h.y, 30, h.ward > 0 ? "#fff0c4" : "#ffffff", h.ward > 0 ? 6 : 2.5, 0.65);
    if (h.safe > 0.5 && !h.dead) this.hoop(h.x, h.y, 42, "#dff4ff", 5, 0.6 + Math.sin(this.time * 10) * 0.25);
    if (h.plated > 0 && !h.dead) { this.hoop(h.x, h.y, 38, "#2a1a12", 11, 0.7); this.hoop(h.x, h.y, 38, "#b9c6cf", 6, 1); }
    if (aim) this.hoop(aim.x, aim.y, aim.r * 72, told === aim.id ? "#ff5a3c" : "#ffd35c", told === aim.id ? 5 : 3, 0.9);
    for (let i = this.hoopsUsed; i < this.hoops.children.length; i++) this.hoops.children[i]!.visible = false;
  }
  /** A ring on the ground. Each size is drawn once and then only moved. */
  private hoop(x: number, y: number, wide: number, color: string, width: number, alpha: number) {
    const w = Math.round(wide), key = `hoop${w}/${width}`; if (!this.icons.has(key)) { const pad = width + 2, c = document.createElement("canvas"); c.width = (w + pad) * 4; c.height = (w / 2 + pad) * 4; const g = c.getContext("2d")!; g.scale(2, 2); g.lineWidth = width; g.strokeStyle = "#fff"; g.beginPath(); g.ellipse(w + pad, w / 2 + pad, w, w / 2, 0, 0, 7); g.stroke(); this.icons.set(key, Texture.from(c)); }
    const s = (this.hoops.children[this.hoopsUsed++] as Sprite | undefined) ?? this.hoops.addChild(new Sprite()); s.texture = this.icons.get(key)!; s.anchor.set(0.5); s.scale.set(0.5); s.tint = color; s.alpha = alpha; s.position.set(sx(x, y), sy(x, y)); s.visible = true;
  }
  /** Small bees without faces: some around their hero, the others around the raiders they sting. */
  private paintBees() {
    const air = this.air;
    for (const a of this.game.areas) {
      if (a.look !== "bees" || a.done) continue;
      const to = swarm(this.game.foes, a), left = a.wait + a.life - a.t, n = left < 1 ? Math.ceil(18 * left) : 18;
      for (let i = 0; i < n; i++) {
        const f = i % 3 ? to[i % Math.max(1, to.length)] : undefined, o = f ?? a, t = this.time * (3.1 + (i % 5) * 0.5) + i * 2.4, wide = f ? 30 : 56, old = this.bees[i], x = sx(o.x, o.y) + Math.cos(t) * wide * (0.6 + (i % 4) * 0.16), y = sy(o.x, o.y) - (f ? 40 : 74) + Math.sin(t * 1.3) * 24;
        // they fly there instead of jumping
        const near = old && Math.hypot(x - old.x, y - old.y) < 900 ? 0.16 : 1, bx = near < 1 ? old!.x + (x - old!.x) * near : x, by = near < 1 ? old!.y + (y - old!.y) * near : y, side = x < bx ? -1 : 1; this.bees[i] = { x: bx, y: by };
        air.ellipse(bx - 3, by - 8, 5, 8).ellipse(bx + 3, by - 9, 5, 8).fill({ color: "#ffffff", alpha: Math.sin(this.time * 60 + i) > 0 ? 0.85 : 0.45 });
        air.ellipse(bx, by, 10, 7).fill("#ffcf3f").stroke({ color: "#2a1a12", width: 3.5 }); air.moveTo(bx - side * 2, by - 6).lineTo(bx - side * 2, by + 6).moveTo(bx + side * 4, by - 5).lineTo(bx + side * 4, by + 5).stroke({ color: "#2a1a12", width: 3 });
      }
    }
  }
  private bees: { x: number; y: number }[] = [];
  private paintDrops() {
    for (const d of this.game.drops) {
      let v = this.drops.get(d);
      if (!v) {
        const box = new Container(); let beam: Sprite | null = null;
        if (d.kind === "item") {
          const it = d.item!, color = RARITIES[it.rarity]!.color, pic = drawIcon(it.base, pieceOf(it)), key = `${it.base}/${it.style}/${it.level}/${it.rarity}`; if (!this.icons.has(key)) this.icons.set(key, Texture.from(pic.canvas));
          if (it.rarity > 0) { const tall = [0, 80, 170, 280, 410][it.rarity]!; box.addChild(this.fx.pool(color, 90 + it.rarity * 34)); beam = box.addChild(this.fx.column(color, tall, 38 + it.rarity * 9)); box.addChild(this.fx.column("#ffffff", tall * 0.7, 9 + it.rarity * 2)).alpha = 0.6; }
          const s = new Sprite(this.icons.get(key)!); s.anchor.set(0.5, 1); s.scale.set(0.272); box.addChild(s);
          if (it.rarity > 1) { const l = label(`${nameOf(it)} · Level ${it.level}`, color, 16); l.y = -52; box.addChild(l); } else { const l = label(`Level ${it.level}`, color, 14); l.y = -40; box.addChild(l); }
        } else box.addChild(isGood(d.kind) ? this.draw(d.kind, { wood: O.drawWood, seeds: O.drawSeeds, water: O.drawDrop }[d.kind], 0.95) : d.kind === "herb" ? this.draw("herb", S.drawHerb, 0.9) : d.kind === "potion" && d.amount ? this.draw("flask", S.drawFlask, 0.8) : this.draw(d.kind, d.kind === "gold" ? S.drawCoins : S.drawPotion, d.kind === "gold" ? 0.62 : 0.8));
        this.things.addChild(box); v = { box, beam }; this.drops.set(d, v);
      }
      const k = Math.min(1, d.t / 0.4), up = Math.sin(k * Math.PI) * 46 * (d.t < 0.4 ? 1 : 0); v.box.position.set(sx(d.x, d.y), sy(d.x, d.y) - up); v.box.zIndex = v.box.y + up; if (v.beam) v.beam.alpha = 0.8 + Math.sin(this.time * 5 + d.x) * 0.2;
    }
    for (const [d, v] of this.drops) if (d.done || !this.game.drops.includes(d)) { v.box.destroy({ children: true }); this.drops.delete(d); }
  }
  private paintShots() {
    for (const s of this.game.shots) {
      let v = this.shots.get(s);
      if (!v && s.look === "camel") { const a = sheet("camel"), b = new Container(), c = new Sprite(a.frames[0]); c.anchor.set(a.ax, a.ay); c.scale.set((1.15 * TALL) / a.tall * (s.vx - s.vy > 0 ? 1 : -1), (1.15 * TALL) / a.tall); b.addChild(c); this.things.addChild(b); v = b; this.shots.set(s, b); }
      if (v && s.look === "camel") { const c = v.children[0] as Sprite, p = this.time * 13 + s.x; c.y = -Math.abs(Math.sin(p)) * 13; c.rotation = Math.sin(p) * 0.09; v.position.set(sx(s.x, s.y), sy(s.x, s.y)); v.zIndex = v.y; if (Math.random() < 0.25) this.fx.dust(s.x, s.y, 1, "#f3e2bd", 0.6); continue; }
      if (!v) {
        const g = new Graphics(), metal = s.by === "hero" && !s.ally ? this.game.playerOf(s.owner)?.edge.color : undefined, col = s.by === "foe" ? "#ff6a4a" : (metal ?? "#ffe14a");
        if (s.look === "wave") { for (const [w, c] of [[1.2, "#2a1a12"], [1, metal && metal !== "#fff3cf" ? metal : "#ffd35c"], [0.62, "#ffffff"]] as const) g.poly(Array.from({ length: 18 }, (_, i) => { const a = i < 9 ? -1.25 + (i / 8) * 2.5 : 1.25 - ((i - 9) / 8) * 2.5, r = i < 9 ? 46 : 46 - 22 * w * Math.cos(a) * 1.1; return [Math.cos(a) * r - 24, Math.sin(a) * 44 * (0.92 + w * 0.08)]; }).flat()).fill(c); }
        else if (s.look === "seed") { g.circle(0, 0, 11).fill("#2a1a12"); g.circle(0, 0, 8).fill(col); g.circle(-2, -3, 3).fill("#ffe2c4"); }
        else if (s.look === "corn") { for (const [x, y] of [[-6, 2], [6, 3], [0, -6]] as const) g.circle(x, y, 9).fill("#2a1a12"); for (const [x, y] of [[-6, 2], [6, 3], [0, -6]] as const) g.circle(x, y, 6.5).fill("#fff6d8"); g.circle(0, 0, 3.5).fill("#ffb92e"); }
        else if (s.look === "juice") { g.circle(0, 0, 13).fill("#2a1a12"); g.circle(0, 0, 10).fill("#b8326b"); g.circle(-3, -3, 3.5).fill("#f2a0c4"); }
        else if (s.look === "peel") { for (const [w, c] of [[15, "#2a1a12"], [9, "#ff9a2b"]] as const) g.arc(0, 0, 15, -1.9, 1.9).stroke({ color: c, width: w, cap: "round" }); g.arc(0, 0, 11.5, -1.8, 1.8).stroke({ color: "#ffe9c4", width: 3, cap: "round" }); }
        else if (s.look === "stone") { g.circle(0, 0, 10).fill("#2a1a12"); g.circle(0, 0, 7).fill("#a39a8e"); g.circle(-2, -2, 2.5).fill("#dcd5ca"); }
        else if (s.look === "ring") { g.circle(0, 0, 19).stroke({ color: "#2a1a12", width: 15 }); g.circle(0, 0, 19).stroke({ color: "#dfe4ea", width: 8 }); g.circle(0, 0, 22).stroke({ color: "#ffffff", width: 2 }); }
        else if (s.look === "barrel") { g.roundRect(-30, -24, 60, 48, 15).fill("#a86a38").stroke({ color: "#2a1a12", width: 6 }); g.rect(-19, -23, 7, 46).fill("#4d4a4c"); g.rect(12, -23, 7, 46).fill("#4d4a4c"); g.rect(-8, -14, 16, 4).fill("#cf9457"); g.rect(-8, 6, 16, 4).fill("#7f4c26"); }
        else if (s.look === "dagger") { g.poly([-4, -6, 24, 0, -4, 6]).fill("#eef1f4").stroke({ color: "#2a1a12", width: 4, join: "round" }); g.poly([-18, -3, -4, -3, -4, 3, -18, 3]).fill("#c8372f").stroke({ color: "#2a1a12", width: 3.5 }); }
        else if (s.look === "javelin") { g.poly([-92, 0, -30, -7, -30, 7]).fill({ color: metal ?? "#fff6b0", alpha: 0.55 }); g.moveTo(-40, 0).lineTo(16, 0).stroke({ color: "#2a1a12", width: 12, cap: "round" }); g.moveTo(-40, 0).lineTo(16, 0).stroke({ color: "#b98048", width: 6, cap: "round" }); g.poly([-46, -9, -30, -3, -30, 3, -46, 9, -41, 0]).fill("#c8372f").stroke({ color: "#2a1a12", width: 3, join: "round" }); g.poly([10, -11, 40, 0, 10, 11, 16, 0]).fill(metal ?? "#eef1f4").stroke({ color: "#2a1a12", width: 4, join: "round" }); }
        else if (s.look === "mill") { g.circle(0, 0, 30).fill("#a39a8e").stroke({ color: "#2a1a12", width: 6 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12).lineTo(Math.cos(a + 0.3) * 27, Math.sin(a + 0.3) * 27).stroke({ color: "#6e655c", width: 4 }); } g.circle(0, 0, 9).fill(metal ?? "#c79a4a").stroke({ color: "#2a1a12", width: 4 }); }
        else if (s.look === "jar") { g.ellipse(0, 3, 15, 14).fill("#c9713f").stroke({ color: "#2a1a12", width: 5 }); g.rect(-13, 2, 26, 4).fill(metal ?? "#e2bd7c"); g.poly([-9, -18, 9, -18, 7, -9, -7, -9]).fill("#c8372f").stroke({ color: "#2a1a12", width: 4, join: "round" }); }
        else if (s.look === "prick") { g.poly([-50, 0, -10, -3, -10, 3]).fill({ color: metal ?? "#dff0c4", alpha: 0.6 }); g.moveTo(-14, 0).lineTo(14, 0).stroke({ color: "#2a1a12", width: 6, cap: "round" }); g.moveTo(-14, 0).lineTo(14, 0).stroke({ color: "#ffffff", width: 2.4, cap: "round" }); g.poly([-24, -8, -10, 0, -24, 8, -19, 0]).fill("#7fc46a").stroke({ color: "#2a1a12", width: 3.5, join: "round" }); }
        else if (s.look === "gust") for (const [w, c, a] of [[13, "#5f7f8c", 0.35], [7, metal && metal !== "#fff3cf" ? metal : "#d6f1f4", 0.9], [2.6, "#ffffff", 1]] as const) for (const [r, x] of [[44, 0], [30, -20], [17, -38]] as const) g.arc(x - 20, 0, r, -1.05, 1.05).stroke({ color: c, width: w * (r / 44) ** 0.5, alpha: a, cap: "round" });
        else if (s.look === "trap") { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); g.poly([c * 25 - n * 5, (n * 25 + c * 5) * 0.56, c * 23, n * 13 - 13, c * 25 + n * 5, (n * 25 - c * 5) * 0.56]).fill("#eef1f4").stroke({ color: "#2a1a12", width: 3, join: "round" }); } g.ellipse(0, 0, 27, 15).stroke({ color: "#2a1a12", width: 11 }); g.ellipse(0, 0, 27, 15).stroke({ color: metal ?? "#96918c", width: 5.5 }); g.ellipse(0, 0, 7, 4.5).fill("#c8372f").stroke({ color: "#2a1a12", width: 3 }); }
        else if (s.look === "disc") { g.circle(0, 0, 25).fill("#eef1f4").stroke({ color: "#2a1a12", width: 6 }); g.circle(0, 0, 19).fill(metal ?? "#8fa3b5").stroke({ color: "#2a1a12", width: 3 }); g.moveTo(0, -17).lineTo(0, 17).stroke({ color: "#c8372f", width: 12 }); g.poly([0, -9, 8, 0, 0, 9, -8, 0]).fill("#ffd35c").stroke({ color: "#2a1a12", width: 3.5, join: "round" }); }
        else if (s.look === "thorn") g.poly([-9, -5, 13, 0, -9, 5]).fill(s.by === "foe" ? "#c23a2a" : "#7fae4a").stroke({ color: "#2a1a12", width: 3 });
        else { const w = s.look === "heavy" ? 1.7 : 1; g.poly([-64 * w, 0, -8, -5 * w, -8, 5 * w]).fill({ color: s.look === "spear" ? "#ffb3a0" : (metal ?? "#fff6b0"), alpha: 0.6 }); g.moveTo(-24 * w, 0).lineTo(12, 0).stroke({ color: "#2a1a12", width: 9 * w }); g.moveTo(-24 * w, 0).lineTo(12, 0).stroke({ color: s.look === "spear" ? "#a86a3a" : col, width: 4 * w }); g.poly([8, -9 * w, 27 * w, 0, 8, 9 * w]).fill(s.look === "spear" ? "#d5dde2" : "#ffffff").stroke({ color: "#2a1a12", width: 3 }); }
        // a special arrow glows, and carries what it does at its tip
        if (s.tip) { const c = ARROW[s.tip].color; g.poly([-80, 0, 4, -9, 4, 9]).fill({ color: s.tip === "pepper" ? "#ffb45c" : "#9fe7ff", alpha: 0.7 }); if (s.tip === "pepper") { g.circle(16, 0, 12).fill(c).stroke({ color: "#2a1a12", width: 4 }); g.circle(12, -4, 3.5).fill("#ffd9a0"); } else g.poly([4, -13, 18, -4, 12, 0, 38, 0, 18, 13, 22, 4, 4, 4]).fill("#eafaff").stroke({ color: c, width: 4, join: "round" }); }
        this.things.addChild(g); v = g; this.shots.set(s, v);
      }
      v.position.set(sx(s.x, s.y), sy(s.x, s.y) - 36); v.zIndex = v.y + 36; v.rotation = s.look === "ring" || s.look === "disc" ? this.time * 22 : s.look === "mill" ? this.time * (s.vx - s.vy > 0 ? 10 : -10) : s.look === "peel" || s.look === "corn" || s.look === "jar" ? this.time * 12 : Math.atan2((s.vx + s.vy) * TY, (s.vx - s.vy) * TX);
      if (s.look === "wave") v.scale.set(1.15);
      if (s.look === "gust") v.scale.set(1.2, 0.95);
      // high arrows climb out of the picture and fall straight down; their shadow shows where
      if (s.look === "sky") { const part = 1 - Math.max(0, Math.min(1, s.left / ARM.skyTime)), up = (d: number) => over(Math.max(0, Math.min(1, d)), 430), run = ((s.vx - s.vy) * TX * ARM.skyTime) * 0.04; v.position.y -= up(part); v.rotation = Math.atan2(up(part) - up(part + 0.04) + (s.vx + s.vy) * TY * ARM.skyTime * 0.04, run); this.air.ellipse(sx(s.x, s.y), sy(s.x, s.y), 16, 8).fill({ color: "#2a1a12", alpha: 0.35 }); this.inked = true; }
      if (s.look === "trap") { const fly = s.vx || s.vy; v.rotation = 0; v.position.y += 34 - (fly ? over(1 - Math.max(0, Math.min(1, s.left / ARM.trapTime)), 70) : 0); v.zIndex = v.position.y - (fly ? 0 : 20); }
      if (s.look === "mill") { v.position.y += 10; if (Math.random() < 0.3) this.fx.dust(s.x, s.y, 1, "#f3e2bd", 0.6); }
      if (s.look === "barrel") { v.position.y += 14; v.rotation = this.time * (s.vx - s.vy > 0 ? 13 : -13); if (Math.random() < 0.4) this.fx.dust(s.x, s.y, 1, "#f3e2bd", 0.7); }
    }
    for (const [s, v] of this.shots) if (s.done || !this.game.shots.includes(s)) { v.destroy(); this.shots.delete(s); }
  }

  /** Effects that belong to what just happened. Returns how long the world should hold its breath. */
  react(e: GameEvent): number {
    const who = this.game.playerOf(e.p ?? 0) ?? this.game.me, mine = who === this.game.me;
    // what friends do is shown smaller, and never shakes this screen
    if (!mine) { const was = this.shake; if (e.k === "hit" && this.leader) { if (e.crit) this.fx.burst(e.x, e.y, "#ffd23f", 1); return 0; } if (e.k === "hit" && !e.crit) { this.fx.number(e.x, e.y, String(e.n), "#d8cdb8", 16); return 0; } if (e.k === "hurt" || e.k === "heal" || e.k === "potion") return 0; this.show1(e, who); if (e.k !== "defeat" || !e.big) this.shake = was; return 0; }
    return this.show1(e, who);
  }
  private show1(e: GameEvent, who: Player): number {
    const h = who.hero, mineOrNear = who === this.game.me;
    switch (e.k) {
      case "hit": { const f = this.game.foes.find(o => o.id === e.foe), color = e.crit ? "#ffd23f" : "#ffffff", size = e.crit ? 38 : 24;
        // many hits on a leader are one number that grows; hits on his raiders are small beside it
        if (f?.boss && this.leader) this.fx.tally(`f${f.id}`, () => ({ x: sx(f.x, f.y), y: sy(f.x, f.y) - f.size * TALL - 26 }), e.n, "", color, size); else this.fx.number(e.x, e.y, String(e.n), color, size, true);
        this.fx.burst(e.x, e.y, color, e.crit ? 1.5 : 0.9); if (f) this.fx.chips(e.x, e.y, JUICE[f.boss ? f.boss.id : f.def.art] ?? "#ffffff", e.crit ? 5 : 2, 0.8); if (f && !this.bitsOff) for (const g of giftsOf(who, mineOrNear)) if (counts(g, who, f)) this.fx.spray(GIFTS[g]!.bit, e.x, e.y, GIFTS[g]!.color, 2, 50); if (e.crit) this.jolt(5); return e.crit ? 0.045 : 0.018; }
      case "hurt": this.jolt(11); this.fx.number(h.x, h.y, `-${e.n}`, "#ff6a5a", 28); return 0.04;
      case "gain": this.gain(e, who); return 0;
      case "heal": if (this.leader) this.fx.tally("heal", () => ({ x: sx(h.x, h.y) + 58, y: sy(h.x, h.y) - 60 }), e.n, "+", "#7fe07a", 20); else this.fx.number(h.x, h.y, `+${e.n}`, "#7fe07a", 26); return 0;
      case "cast": {
        const k = e.skill; this.swing = this.heroes.get(who.id)?.figure.rising ? -1 : 1;
        if (!k.cost) { this.attack(e, who); return 0; }
        if (mineOrNear && k.ar) this.fx.word(h.x, h.y, k.ar, k.color, 27, 120, true);
        if (k.shape === "arc") this.fx.cut(e.x, e.y, e.angle, k.range! * 1.05, Math.min(2.9, k.angle!), k.color, this.swing);
        if (k.shape === "dash") this.fx.trail(e.x, e.y, h.x, h.y, k.color); if (k.shape === "leap") this.fx.dust(e.x, e.y, 6); if (k.shape === "ward") this.fx.pillar(h.x, h.y, k.color); if (k.shape === "crack") this.jolt(16); if (k.shape === "aid") { this.fx.sparks(h.x, h.y, k.color, 16); for (const a of who.allies) this.fx.sparks(a.x, a.y, k.color, 8); } if (k.shape === "banner") this.fx.dust(e.x, e.y, 9); if (k.shape === "smoke") { this.fx.dust(e.x, e.y, 16, "#c9bfd2", 1.8); this.fx.dust(e.x, e.y, 10, "#8b8494", 1.1); } if (k.shape === "flurry") this.jolt(8);
        return k.cost > 40 ? 0.08 : 0;
      }
      case "ground": this.fx.slam(e.x, e.y, e.r, e.by === "hero" ? "#ffb45c" : "#ff7a5a", this.theme.cliffShade); this.jolt(5 + e.r * 2.5); return 0;
      case "defeat": this.fx.chips(e.x, e.y, JUICE[e.art] ?? "#ffffff", e.big ? 34 : 11, e.big ? 1.7 : 1.15, 40 * e.size); this.fx.dust(e.x, e.y, e.big ? 12 : 5, "#fff3da", e.size); this.fx.burst(e.x, e.y, "#ffffff", 1.3 * e.size); if (mineOrNear) this.count(e); if (e.big) this.jolt(20); return e.big ? 0.16 : 0.02;
      case "burst": this.fx.slam(e.x, e.y, e.r, "#ff8a3c", "#8c2f1a"); this.fx.burst(e.x, e.y, "#ffd35c", 2.6, 30); this.fx.chips(e.x, e.y, "#e2573a", 9, 1.2, 20); this.fx.sparks(e.x, e.y, "#ff9d2e", 8); this.jolt(5); return 0;
      case "edge": { if (e.e < 0) { this.fx.cut(e.x, e.y, e.angle, 2.2, 3.1, who.edge.color, 1, 0.6, 0.28); return 0; } const m = EDGES[e.e]!; this.fx.metal(m.id, e.x, e.y, m.color, m.dark, 11); if (m.id === "stone") this.jolt(6); return 0; }
      case "blocked": this.fx.number(e.x, e.y, "Blocked", "#cfe3ef", 24); this.fx.burst(e.x, e.y, "#cfe3ef", 1.6); return 0.04;
      case "held": this.repaint("ware"); this.fx.sparks(who.hero.x, who.hero.y, "#ffd35c", 12); return 0;
      case "shout": this.fx.word(who.hero.x, who.hero.y, `${callText(e.n)}\u200f`, Scene.colorOf(who.id), 32, 130); return 0;
      case "called": { this.fx.number(e.x, e.y, "Come!", "#ffe14a", 30); this.fx.dust(e.x, e.y, 4); return 0; }
      // what a leader does stands beside his name (see Hud.act), and the buttons of the companions show what they did
      case "ability": { if (this.leader) { if (e.foe === undefined) this.fx.dust(e.x, e.y, 6); return 0; } this.fx.number(e.x, e.y, e.name, "#d9f0b0", 24); this.fx.dust(e.x, e.y, 6); return 0; }
      case "unit": { const { x, y } = h; this.fx.pillar(x, y, "#8fd66f"); return 0; }
      case "ready": this.fx.sparks(e.x, e.y, "#ffd23f", 12, 120); this.fx.glow(e.x, e.y, "#ffd23f", 1.5, 0, 0.4); return 0;
      case "big": {
        const b = who.arm.big, m = who.edge; if (!b) return 0; const aimed = (["needle", "spear", "greatbow", "longknife", "crossbow"] as string[]).includes(who.arm.id), end = { x: e.x + Math.cos(e.angle) * e.r, y: e.y + Math.sin(e.angle) * e.r };
        if (mineOrNear) this.fx.word(e.x, e.y, b.ar, "#ffd23f", 34, 140, true);
        if (aimed) { this.fx.trail(e.x, e.y, end.x, end.y, "#ffd23f"); this.fx.thrust(e.x, e.y, e.angle, e.r, 1.8, "#ffd23f", m.dark); this.fx.slam(e.x, e.y, 1, "#ffd23f", m.dark); this.fx.dust(e.x, e.y, 8); }
        else { this.fx.slam(e.x, e.y, Math.max(1.6, Math.min(3, e.r)), "#ffd23f", m.dark); this.fx.cut(e.x, e.y, e.angle, Math.max(1.8, Math.min(3, e.r)), 2.95, "#ffd23f", 1, 0.5, 0.36); }
        if (who.arm.id === "pick") this.fx.chips(e.x, e.y, "#d9b48a", 24, 1.7, 40); if (who.arm.id === "knives") this.fx.burst(e.x, e.y, "#ffd23f", 2.4);
        this.jolt(14); return 0.09;
      }
      case "perfect": this.fx.number(h.x, h.y, "Perfect dodge!", "#9fe7ff", 27); this.fx.sparks(h.x, h.y, "#9fe7ff", 14); return 0.07;
      case "chain": this.fx.chain(e.from, e.to, e.color); return 0;
      case "told": this.fx.word(e.x, e.y, `${e.text}\u200f`, e.right ? "#d9f0b0" : "#ffb0a0", 30, 130); return 0;
      case "lure": {
        // his question stands at the top already
        if (e.text && e.what !== "ask") this.fx.word(e.x, e.y, `${e.text}\u200f`, e.what === "wrong" || e.what === "not" ? "#ff9d86" : "#ffe08a", 34, 1.8 * TALL + 40);
        if (e.what === "wrong" || e.what === "not") { this.fx.pillar(e.x, e.y, "#ff5a3c"); this.fx.slam(e.x, e.y, 2.2, "#ff7a5a", "#8c2f1a"); this.jolt(12); } else if (e.what === "fall") { this.fx.dust(e.x, e.y, 22, "#f3e2bd", 2); this.fx.chips(e.x, e.y, "#c79a5f", 18, 1.4, 20); this.jolt(22); return 0.08; } else if (e.what === "out") { this.fx.dust(e.x, e.y, 14, "#f3e2bd", 1.6); this.jolt(14); } return 0;
      }
      case "ail": { const a = AILS.find(a => a.id === e.what)!; this.fx.word(e.x, e.y, a.ar, a.color, 34, 150, true); this.fx.number(e.x, e.y, a.name, a.color, 24, true); this.fx.burst(e.x, e.y, a.color, 2); return 0; }
      case "cured": this.fx.number(e.x, e.y, e.what === "held" ? "Free!" : "Better!", "#a8f08a", 26); for (let i = 0; i < 5; i++) this.fx.bit("plus", sx(e.x, e.y) + (Math.random() - 0.5) * 60, sy(e.x, e.y) - 30 - Math.random() * 40, "#8fe07a", 0, -60, 0, 0.7, 0.55); return 0;
      case "guard": this.fx.number(e.x, e.y, e.text ?? "Guard broken!", "#cfe3ef", e.text ? 27 : 22); this.fx.chips(e.x, e.y, "#b9c6cf", 12, 1.3); return 0.06;
      case "up": this.fx.pillar(h.x, h.y, "#8fe07a"); return 0;
      case "down": this.fx.dust(h.x, h.y, 9, "#fff3da", 1.2); return 0;
      case "level": this.fx.pillar(h.x, h.y, "#ffd35c"); return 0;
      case "tool": { const c = GADGET[e.id].color; this.fx.word(e.x, e.y, GADGET[e.id].ar, "#fff3cf", 27, 120, true); if (e.id === "wind" || e.id === "rope") { this.fx.slam(e.x, e.y, e.id === "wind" ? 4.5 : 3, c, "#5a3421"); this.fx.dust(e.x, e.y, 14, "#fff3da", 1.6); } else if (e.id === "skin" || e.id === "shield" || e.id === "whetstone") { this.fx.sparks(e.x, e.y, c, 22); this.fx.slam(e.x, e.y, 1.6, c, "#5a3421"); } else if (e.id === "firework") this.fx.firework(e.x, e.y, e.to.x, e.to.y); else if (e.id === "oil" || e.id === "plates" || e.id === "coffee" || e.id === "boots" || e.id === "hive") { this.fx.pillar(e.x, e.y, c); if (e.id === "plates") this.fx.chips(e.x, e.y, "#b9c6cf", 12, 0.9, 60); } else if (e.id !== "kettle") this.fx.dust(e.to.x, e.to.y, 8, c, 1.2); return 0; }
      case "gadget": this.fx.pillar(h.x, h.y, GADGET[e.id].color); return 0;
      case "open": if (e.type === "keg") { const t = this.game.map.things.find(t => t.type === "keg" && Math.hypot(t.x - e.x, t.y - e.y) < 0.1); if (t) { this.lit.add(t); setTimeout(() => { if (this.lit.delete(t) && this.objects.has(t)) { this.objects.get(t)!.paint(); this.fx.chips(e.x, e.y, "#c2452f", 18, 1.6, 30); this.fx.sparks(e.x, e.y, "#ffb04a", 26, 160); } }, 900); } this.repaint("keg"); this.fx.sparks(e.x, e.y, "#ffd35c", 12); return 0; }
      this.repaint(); if (e.type === "jar" || e.type === "pile") this.fx.chips(e.x, e.y, e.type === "jar" ? "#d67a43" : "#a5713f", 9, 0.8, 20); else this.fx.sparks(e.x, e.y, e.type === "well" ? "#8fe0ff" : "#ffd35c", 18); return 0;
      case "goal": this.repaint("exit"); { const { x, y } = this.game.map.exit; this.fx.pillar(x, y, "#ffd35c"); } return 0;
      case "drop": if (e.rarity >= 3) { this.fx.sparks(e.x, e.y, RARITIES[e.rarity]!.color, 30); this.fx.slam(e.x, e.y, 2.4, RARITIES[e.rarity]!.color, "#5a3421"); this.fx.pillar(e.x, e.y, RARITIES[e.rarity]!.color); if (e.rarity === 4) this.jolt(10); } return 0;
      case "potion": { const s = SUPPLY[e.id]; this.fx.sparks(h.x, h.y, s.color, 16); this.fx.word(h.x, h.y, s.ar, "#fff3cf", 25, 120, true); return 0; }
      case "good": this.fx.number(h.x, h.y, `+${e.n} ${GOOD[e.id].name.toLowerCase()}`, GOOD[e.id].color, 18, true); return 0;
      case "herb": this.fx.number(h.x, h.y, `+${e.n} ${e.n > 1 ? "herbs" : "herb"}`, "#b9ef7e", 18, true); return 0;
      case "tired": this.fx.number(h.x, h.y, "Out of stamina", "#8fe6dd", 22); return 0;
      case "ambush": this.fx.word(e.x, e.y, "كَمِين", "#ff8a5c", 40, 130); this.fx.dust(e.x, e.y, 14, "#fff3da", 1.4); this.jolt(12); return 0;
      default: return 0;
    }
  }
  /** Defeats close together are counted out loud, in Arabic; now and then a raider's own name is shown. */
  private count(e: Extract<GameEvent, { k: "defeat" }>) {
    this.streak = this.time < this.streakEnd ? this.streak + 1 : 1; this.streakEnd = this.time + 2.2; const h = this.game.hero;
    if (this.streak >= 2 && this.streak <= 10) this.fx.word(h.x, h.y, NUMBERS[this.streak - 1]!, this.streak > 6 ? "#ff9d2e" : this.streak > 3 ? "#ffd35c" : "#fff3cf", 26 + this.streak * 2, 150, true);
    else if (this.streak === 1) { const f = Object.values(FOES).find(f => f.art === e.art); if (f && Math.random() < 0.5) this.fx.word(e.x, e.y, f.ar, "#fff3cf", 24, 96, true); }
  }
  /** A basic attack. Every kind of weapon draws its own lines, in the colour of its metal. */
  private attack(e: Extract<GameEvent, { k: "cast" }>, who: Player) {
    const k = e.skill, arm = who.arm.id, m = who.edge, r = k.range ?? 2, wide = Math.min(2.95, k.angle ?? 1), way = this.swing, tip = { x: e.x + Math.cos(e.angle) * Math.min(r, 2) * 0.8, y: e.y + Math.sin(e.angle) * Math.min(r, 2) * 0.8 };
    if (k.shape === "shots") { this.fx.burst(e.x + Math.cos(e.angle) * 0.6, e.y + Math.sin(e.angle) * 0.6, m.color, arm === "crossbow" || arm === "fan" || arm === "greatbow" ? 1.1 : 0.6, 40); if (arm === "crossbow" || arm === "fan" || arm === "greatbow" || arm === "millstone") { this.fx.dust(e.x, e.y, 3); this.jolt(3); } return; }
    if (arm === "flail") {
      if (k.shape === "ring") { this.fx.ball(e.x, e.y, e.angle, r * 0.95, m.color, true); this.fx.cut(e.x, e.y, e.angle, r * 1.05, 2.95, m.color, 1, 0.62, 0.32); }
      else { const d = Math.max(0.8, Math.min(r * 0.75, Math.hypot(e.to.x - e.x, e.to.y - e.y))); this.fx.ball(e.x, e.y, e.angle, d, m.color); this.fx.chips(e.x + Math.cos(e.angle) * d, e.y + Math.sin(e.angle) * d, m.dark, 7, 1, 10); }
    }
    else if (arm === "hook" && k.shape === "line") { const x = e.x + Math.cos(e.angle) * r, y = e.y + Math.sin(e.angle) * r; this.fx.trail(e.x, e.y, x, y, "#e2bd7c"); this.fx.thrust(e.x, e.y, e.angle, r, 0.45, "#f0dcae", m.dark); this.fx.cut(x - Math.cos(e.angle) * 0.7, y - Math.sin(e.angle) * 0.7, e.angle, 0.9, 1.4, m.color, way, 0.5, 0.26); }
    else if (arm === "cape" && wide > 2) { this.fx.cut(e.x, e.y, e.angle, r * 1.1, wide, m.dark, way, 0.42, 0.34); this.fx.cut(e.x, e.y, e.angle, r * 1.05, wide, m.color, way, 0.75, 0.24); }
    else if (arm === "disc") { this.fx.cut(e.x, e.y, e.angle, r * 1.1, 1, m.color, way, 0.25, 0.2); if (k.stun) { this.fx.burst(tip.x, tip.y, "#ffffff", 1.8); this.jolt(5); } }
    else if ((arm === "forge" || arm === "pillar") && k.shape === "blow") { const c = arm === "forge" ? "#ff9a3c" : m.color, x = e.x + Math.cos(e.angle) * r * 0.75, y = e.y + Math.sin(e.angle) * r * 0.75; this.fx.cut(e.x, e.y, e.angle, r * 1.15, 0.5, c, way, 0.3, 0.24); if (arm === "forge") this.fx.sparks(x, y, "#ffb04a", who.frenzy > 0 ? 18 : 9, 90); else this.fx.chips(x, y, "#a39a8e", 9, 1.1, 14); this.jolt(5); }
    else if (k.shape === "line") { this.fx.thrust(e.x, e.y, e.angle, r, k.width! * 1.8, m.color, m.dark); if (arm === "axe") { this.fx.dust(tip.x, tip.y, 6); this.jolt(6); } if (arm === "crook") this.fx.cut(e.x + Math.cos(e.angle) * r * 0.62, e.y + Math.sin(e.angle) * r * 0.62, e.angle, 1, 1.25, m.color, way, 0.55, 0.24); }
    else if (arm === "net" && k.shape === "blow") { const d = Math.max(0.8, Math.min(r * 0.75, Math.hypot(e.to.x - e.x, e.to.y - e.y))); this.fx.net(e.x + Math.cos(e.angle) * d, e.y + Math.sin(e.angle) * d, k.width! * (who.sheet.powers.has("u-fisher") ? 1.6 : 1), "#f0dcae"); }
    else if (arm === "fists" && k.shape === "arc") { this.fx.burst(tip.x, tip.y, m.color, 1.3); this.fx.cut(e.x, e.y, e.angle, r, 0.6, m.color, way, 0.2, 0.16); }
    else if (arm === "claws" && k.shape === "arc") for (const [d, c] of [[1.05, m.color], [0.8, "#ffffff"], [0.55, m.color]] as const) this.fx.cut(e.x, e.y, e.angle, r * d, 0.8, c, way, 0.8, 0.13);
    else if (arm === "ribbon") { this.fx.cut(e.x, e.y, e.angle, r * 1.05, wide, m.color, way, 0.8, 0.22); this.fx.cut(e.x, e.y, e.angle, r * 0.95, wide, "#ffffff", -way, 0.86, 0.4); }
    else if (arm === "ram" && k.shape === "dash") { this.fx.trail(e.x, e.y, who.hero.x + Math.cos(e.angle), who.hero.y + Math.sin(e.angle), m.color); this.fx.dust(e.x, e.y, 8); this.fx.burst(who.hero.x + Math.cos(e.angle), who.hero.y + Math.sin(e.angle), "#ffffff", 1.8); this.jolt(6); }
    else if (arm === "dart" && k.shape === "ring") { this.fx.cut(e.x, e.y, e.angle, r, 2.95, "#f0dcae", 1, 0.88, 0.32); this.fx.cut(e.x, e.y, e.angle, r * 1.05, 0.5, m.color, 1, 0.8, 0.3); }
    else if (arm === "waterpole") { this.fx.cut(e.x, e.y, e.angle, r * 1.05, k.shape === "ring" ? 2.95 : wide, k.shape === "ring" ? "#6fdcf0" : m.color, way, 0.55, 0.24); if (k.shape === "ring") for (let i = 0; i < 5; i++) this.fx.metal("water", e.x + Math.cos(i * 1.26) * r * 0.7, e.y + Math.sin(i * 1.26) * r * 0.7, "#6fdcf0", "#1f7f9c", 4); }
    else if (arm === "tower") { this.fx.cut(e.x, e.y, e.angle, r * 1.1, 1, m.color, way, 0.25, 0.2); this.fx.dust(tip.x, tip.y, 4, "#f3e2bd", 0.9); if (k.shape === "dash") { this.fx.burst(tip.x, tip.y, "#ffffff", 2); this.jolt(6); } }
    else if (k.shape === "dash") { this.fx.trail(e.x, e.y, who.hero.x + Math.cos(e.angle), who.hero.y + Math.sin(e.angle), m.color); this.fx.dust(e.x, e.y, 3); }
    else if (k.shape === "blow") { this.fx.cut(e.x, e.y, e.angle, r * 1.15, 0.5, m.color, way, 0.3, 0.24); this.fx.chips(tip.x, tip.y, m.dark, 5, 0.9, 10); }
    else if (k.shape === "ring") this.fx.cut(e.x, e.y, e.angle, r * 1.1, 2.95, m.color, way, 0.55, 0.28);
    else if (who.arm.near && k !== who.basic) { this.fx.cut(e.x, e.y, e.angle, r, Math.min(wide, 0.7), m.color, 1, 0.7, 0.14); this.fx.cut(e.x, e.y, e.angle + 0.25, r * 0.9, Math.min(wide, 0.7), "#ffffff", -1, 0.76, 0.17); if (wide > 2) this.fx.cut(e.x, e.y, e.angle, r * 1.15, wide, m.color, way, 0.72, 0.22); }
    else if (arm === "twin") { this.fx.cut(e.x, e.y, e.angle, r, wide, m.color, way, 0.72, 0.15); if (wide > 1.4) this.fx.cut(e.x, e.y, e.angle, r * 0.85, wide, "#ffffff", -way, 0.76, 0.2); }
    else if (arm === "double") { this.fx.cut(e.x, e.y, e.angle, r * 1.05, 1.5, m.color, 1, 0.66, 0.2); this.fx.cut(e.x, e.y, e.angle + Math.PI, r * 1.05, 1.5, r > 2 ? "#ffffff" : m.color, 1, 0.66, 0.2); }
    else if (arm === "spear" && wide < 1) this.fx.thrust(e.x, e.y, e.angle, r, 1, m.color, m.dark);
    else if (arm === "great" || arm === "axe") { this.fx.cut(e.x, e.y, e.angle, r * 1.12, wide, m.color, way, 0.26, 0.27); this.fx.dust(tip.x, tip.y, 3, "#f3e2bd", 0.8); }
    else if (arm === "mace") { this.fx.cut(e.x, e.y, e.angle, r, wide, m.color, way, 0.3, 0.18); if (k.stun) { this.fx.burst(tip.x, tip.y, "#ffffff", 1.8); this.jolt(5); } }
    else this.fx.cut(e.x, e.y, e.angle, r * 1.05, wide, m.color, way, arm === "long" ? 0.62 : 0.46);
    if (m.id !== "steel") this.fx.metal(m.id, tip.x, tip.y, m.color, m.dark, 3);
  }
  private jolt(n: number) { this.shake = Math.max(this.shake, n); }
  /** From a place in the window to a place in the world. */
  pointAt(px: number, py: number) { return toWorld((px - this.world.x) / this.zoom, (py + 24 - this.world.y) / this.zoom); }
  picture(key: string) { return artUrl(key); }
}
