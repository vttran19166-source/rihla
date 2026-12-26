import { describe, expect, it } from "vitest";
import { STAGES } from "../src/content/acts";
import { HUNT } from "../src/content/balance";
import { CLASS_ARMOR, garbById, garbEarlyMapsOf, garbEarlyOn, garbHomesOn, garbHuntsOn, garbValue, type GarbId } from "../src/content/classarmor";
import { HEROES, type HeroId } from "../src/content/heroes";
import { BASES, type Rarity } from "../src/content/items";
import { Game, noInput, type Input } from "../src/core/game";
import { powerOf, sheetOf } from "../src/core/hero";
import { garbHuntFor, hunt, huntChance } from "../src/core/hunt";
import { baseOf, baseOfGarb, fits, garbOf, makeItem, nameOf } from "../src/core/items";
import { dressed } from "../src/core/look";
import { heroOf, readProfile, setDye, setLook, collect, wearItem } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { closedHelm } from "../src/render/rig";
import { clearing, empty, player } from "./helpers";

const run = (g: Game, seconds: number, input: Partial<Input> = {}) => {
  const all: Game["events"] = [];
  for (let t = 0; t < seconds; t += 1 / 60) { g.step(1 / 60, { ...noInput(), ...input }); all.push(...g.events); g.events = []; }
  return all;
};

function clad(id: GarbId, rarity: Rarity = 2, stage = 0) {
  const a = garbById(id), p = player(a.hero), h = heroOf(p);
  h.level = 20;
  const item = makeItem(20, a.hero, seeded(7), { base: baseOfGarb(id), exact: rarity });
  h.worn[a.slot] = item;
  const g = empty(stage, a.hero, p);
  clearing(g);
  g.sheet.crit = 0;
  g.hero.safe = 0;
  const foe = g.addFoe({ x: g.hero.x + 1.4, y: g.hero.y, foe: "tomato", pack: 1 }, true);
  foe.health = foe.max = 1e8;
  foe.damage = 0;
  foe.stun = 1e6;
  return { g, foe, p, item };
}

describe("class-specific map armors", () => {
  it("gives each class a 5-piece panoply across the 5 regions, with 2 hard-to-get masterworks per class", () => {
    expect(CLASS_ARMOR).toHaveLength(25);
    for (const h of HEROES) {
      const mine = CLASS_ARMOR.filter(a => a.hero === h.id);
      expect(mine, h.id).toHaveLength(5);
      expect(mine.map(a => a.slot).sort(), h.id).toEqual(["armor", "cloak", "gloves", "helmet", "shoulders"]);
      expect(mine.map(a => STAGES[a.home - 1]!.act).sort(), h.id).toEqual([0, 1, 2, 3, 4]);
      expect(mine.filter(a => a.hard), h.id).toHaveLength(2);
    }
    for (const a of CLASS_ARMOR) {
      const base = baseOfGarb(a.id);
      expect(base, a.id).toBeGreaterThanOrEqual(58);
      expect(BASES[base]!.hero).toBe(a.hero);
      expect(BASES[base]!.slot).toBe(a.slot);
      expect(a.ar).toMatch(/[\u064B-\u0652]/);
      expect(a.maps).toContain(a.home);
      expect(garbValue(a, 4)).toBeGreaterThan(garbValue(a, 0));
    }
  });

  it("fits only its own class, adds its passive to the hero sheet, and works with looks and dyes", () => {
    for (const a of CLASS_ARMOR) {
      const item = makeItem(12, a.hero, seeded(2), { base: baseOfGarb(a.id), exact: 2 });
      expect(garbOf(item)).toBe(a.id);
      expect(nameOf(item)).toContain(a.name);
      for (const h of HEROES) expect(fits(item, h.id)).toBe(h.id === a.hero);

      const wrong = player(HEROES.find(h => h.id !== a.hero)!.id);
      heroOf(wrong).level = 20;
      wrong.bag.push(item);
      expect(wearItem(wrong, item)).toBe(false);

      const own = player(a.hero), oh = heroOf(own);
      oh.level = 20;
      const plain = makeItem(12, a.hero, seeded(2), { slot: a.slot, exact: 0 });
      oh.worn[a.slot] = plain;
      const before = powerOf(oh);
      own.bag.push(item);
      expect(wearItem(own, item)).toBe(true);
      expect(sheetOf(oh).garbs.get(a.id)).toBe(garbValue(a, 2));
      expect(powerOf(oh)).toBeGreaterThan(before);
      expect(dressed(oh).pieces[a.slot]!.garb).toBe(a.id);

      // Wardrobe override hides garb picture without losing combat passive; dye tints it when worn normally
      const other = makeItem(12, a.hero, seeded(3), { base: baseOfGarb(a.id), style: 3 });
      collect(own, other);
      expect(setLook(own, a.slot, 3)).toBe(true);
      expect(dressed(oh).pieces[a.slot]!.garb).toBeUndefined();
      expect(sheetOf(oh).garbs.get(a.id)).toBe(garbValue(a, 2));
      setLook(own, a.slot, null);
      setDye(own, a.slot, 4);
      expect(dressed(oh).pieces[a.slot]!.garb).toBe(a.id);
      expect(dressed(oh).pieces[a.slot]!.dye).toBeTruthy();
    }
    expect(closedHelm({ style: 7, rarity: 4, dye: null, garb: "ironcrown" })).toBe(true);
    expect(closedHelm({ style: 0, rarity: 2, dye: null, garb: "orchardcowl" })).toBe(false);
  });

  it("drops only on its themed maps, comes earlier on harder play, and never drops from mapless or bare sources", () => {
    const rng = seeded(11);
    for (let i = 0; i < 1500; i++) {
      expect(garbOf(makeItem(15, "wanderer", rng, { any: true }))).toBeUndefined();
      expect(garbOf(makeItem(15, "wanderer", rng, { any: true, bare: true, map: 7 }))).toBeUndefined();
    }
    // Map 3 (Reed Marsh) has Reed-Wind Mantle (cloak, wanderer) and Orchard Shadow Cowl (helmet, assassin)
    const found3 = new Set<string>();
    for (let i = 0; i < 1200; i++) {
      const g = garbOf(makeItem(3, "wanderer", rng, { any: true, map: 3 }));
      if (g) found3.add(g);
    }
    expect([...found3].sort()).toEqual(["orchardcowl", "reedwind"]);

    // With 1 difficulty step on map 1 (The Broken Bridge), map 7 non-hard class armors (mirage, signalsash) can drop early
    expect(garbEarlyOn(1, 1).map(g => g.id).sort()).toEqual(["mirage", "signalsash"]);
    const earlyFound = new Set<string>();
    for (let i = 0; i < 1200; i++) {
      const g = garbOf(makeItem(7, "wanderer", rng, { any: true, map: 1, steps: 1 }));
      if (g) earlyFound.add(g);
    }
    expect(earlyFound.has("mirage")).toBe(true);

    // Hard-to-get class armors never drop randomly or come early
    for (const a of CLASS_ARMOR.filter(x => x.hard)) {
      expect(garbEarlyMapsOf(a.id, 1)).toHaveLength(0);
      expect(garbEarlyMapsOf(a.id, 2)).toHaveLength(0);
      for (const m of a.maps) for (let i = 0; i < 300; i++) expect(garbOf(makeItem(m, a.hero, rng, { any: true, slot: a.slot, map: m, steps: 2 }))).not.toBe(a.id);
    }

    // First clear of home map drops the class's home armor for certain
    const p = player("wanderer"), g = empty(2, "wanderer", p); // index 2 = map 3, home of reedwind
    expect(garbHomesOn(3).map(x => x.id)).toContain("reedwind");
    g.goal.need = 1;
    (g as unknown as { progress(): void }).progress();
    expect(g.drops.some(d => d.item && garbOf(d.item) === "reedwind" && d.item.rarity >= 1)).toBe(true);
  });

  it("hunts hard-to-get class armors at the map goal, boosts odds with stars and difficulty, and scales level with keepUp", () => {
    for (const a of CLASS_ARMOR.filter(x => x.hard)) {
      for (const m of a.maps) expect(garbHuntFor(m, a.hero)).toBe(a);
      expect(garbHuntsOn(a.home)).toContain(a);
    }
    const win = (hero: HeroId, level: number, misses: number, tier = 0) => {
      const p = player(hero);
      p.cleared[STAGES[level - 1]!.id] = 1;
      p.hunts.galescale = misses;
      const g = new Game(STAGES[level - 1]!, p, tier, 5);
      g.goal.need = 1;
      (g as unknown as { progress(): void }).progress();
      return { p, item: g.drops.map(d => d.item).find(i => i && garbOf(i) === "galescale") };
    };
    const got = win("wanderer", 22, 99);
    expect(got.item).toBeDefined();
    expect(got.item!.rarity).toBeGreaterThanOrEqual(HUNT.least);
    expect(got.p.hunts.galescale).toBe(0);
    expect(win("archer", 22, 99).item).toBeUndefined();

    // Persisted in profile.hunts and boosted by stars
    const p = player("wanderer");
    p.hunts = { galescale: 5, reedwind: 4 };
    expect(readProfile(JSON.parse(JSON.stringify(p))).hunts).toEqual({ galescale: 5 });
    const ga = garbById("galescale");
    expect(huntChance(p, ga, 4)).toBeGreaterThan(huntChance(p, ga, 0));
    expect(hunt(p, ga, 0, () => 0.99)).toBe(false);

    // keepUp scales hard class armor when worn and on level-up, while non-hard armor keeps its level
    const hardItem = makeItem(10, "wanderer", seeded(1), { base: baseOfGarb("galescale"), exact: 3 });
    const softItem = makeItem(10, "wanderer", seeded(1), { base: baseOfGarb("reedwind"), exact: 2 });
    const oldArmor = hardItem.stats.armor!;
    heroOf(p).level = 22;
    p.bag.push(hardItem, softItem);
    expect(wearItem(p, hardItem)).toBe(true);
    expect(wearItem(p, softItem)).toBe(true);
    expect(hardItem.level).toBe(22);
    expect(hardItem.stats.armor!).toBeGreaterThan(oldArmor * 2);
    expect(softItem.level).toBe(10);
    expect(baseOf(hardItem).garb).toBe("galescale");
  });

  it("triggers per-class combat logic across all five classes", () => {
    // Swordsman: Mirage dodge builds Rhythm & boosts cut; Cliff-Dancer echoes every 3rd hit at >= 5 Rhythm; Gale-Scale Dash sparks & restores stamina
    {
      const { g } = clad("mirage");
      run(g, 0.05, { dodge: true, x: 1 });
      expect(g.hero.rhythm).toBe(2);
      expect(g.me.garbCut).toBeGreaterThan(0);

      const c = clad("cliffdancer");
      c.g.hero.rhythm = 6; c.g.hero.rhythmTime = 5;
      const e = run(c.g, 2.2, { attack: true });
      expect(e.some(x => x.k === "chain")).toBe(true);

      const s = clad("galescale");
      s.g.hero.vigor = 40;
      run(s.g, 0.25, { skill: 1, aim: { x: s.foe.x, y: s.foe.y } }); // Dash Strike
      expect(s.g.hero.vigor).toBeGreaterThan(24);
    }

    // Archer: Palm-Draw restores extra stamina > 5 steps; Cliff-Sight increases long-range damage; Watch-Wall marks soft spot on Piercing Shot
    {
      const a = clad("palmdraw"), b = clad("dunewind");
      a.foe.x = a.g.hero.x + 6.5; b.foe.x = b.g.hero.x + 6.5;
      a.g.hero.vigor = b.g.hero.vigor = 10;
      a.g.hitFoe(a.foe, 20, null, false); b.g.hitFoe(b.foe, 20, null, false);
      expect(a.g.hero.vigor).toBeGreaterThan(b.g.hero.vigor);

      const cs = clad("cliffsight");
      cs.foe.x = cs.g.hero.x + 9.5;
      const farStart = cs.foe.health;
      cs.g.hitFoe(cs.foe, 1000, null, false);
      const farDmg = farStart - cs.foe.health;
      cs.foe.x = cs.g.hero.x + 5.2;
      const nearStart = cs.foe.health;
      cs.g.hitFoe(cs.foe, 1000, null, false);
      expect(farDmg).toBeGreaterThan((nearStart - cs.foe.health) * 1.12);

      const ww = clad("watchwall");
      ww.foe.x = ww.g.hero.x + 5;
      run(ww.g, 1, { skill: 1, aim: { x: ww.foe.x, y: ww.foe.y } }); // Piercing Shot
      expect(ww.foe.soft).toBeGreaterThan(2);
    }

    // Heavy Swordsman: Mill-Timber grants rind on stun; Quarry Bastion reduces damage below half health; Iron-Crown lengthens stuns & heals in Stone Skin
    {
      const m = clad("milltimber");
      m.foe.stun = 0;
      m.g.hitFoe(m.foe, 40, { stun: 0.6 }, false);
      expect(m.g.hero.shell).toBeGreaterThan(0);

      const qb = clad("quarrybastion"), plain = clad("milltimber");
      qb.g.hero.health = Math.floor(qb.g.sheet.health * 0.4);
      plain.g.hero.health = Math.floor(plain.g.sheet.health * 0.4);
      const h1 = qb.g.hero.health, h2 = plain.g.hero.health;
      qb.g.hurtHero(80, null); plain.g.hurtHero(80, null);
      expect((h1 - qb.g.hero.health) / qb.g.sheet.health).toBeLessThan((h2 - plain.g.hero.health) / plain.g.sheet.health);

      const ic = clad("ironcrown");
      ic.foe.stun = 0;
      ic.g.hitFoe(ic.foe, 40, { stun: 1 }, false);
      expect(ic.foe.stun).toBeGreaterThan(1.3);
      ic.g.hero.ward = 3; ic.g.hero.health = 20; ic.g.sheet.regen = 0;
      run(ic.g, 1);
      expect(ic.g.hero.health).toBeGreaterThan(20);
    }

    // Support: Healer's Coat restores stamina on Bandages; Beacon Helm grants rind in Rally Banner; Sovereign Cloak halves companion recovery time
    {
      const hc = clad("healercoat");
      hc.g.hero.vigor = 40;
      run(hc.g, 0.3, { skill: 0 }); // Bandages
      expect(hc.g.hero.vigor).toBeGreaterThan(28);

      const bh = clad("beaconhelm");
      run(bh.g, 0.8, { skill: 2 }); // Rally Banner
      expect(bh.g.hero.shell).toBeGreaterThan(0);

      const sc = clad("sovereigncloak");
      sc.g.allies[0]!.down = 4;
      run(sc.g, 2.2);
      expect(sc.g.allies[0]!.down).toBeLessThanOrEqual(0);
    }

    // Assassin: Dune-Stalker re-opens injured raiders to First Strike; Rain-Needle guarantees crit after dodge; Night-Veil resets Shadow Step & grants safety on defeat
    {
      const ds = clad("dunestalker");
      ds.foe.stun = 0; ds.foe.health = ds.foe.max * 0.5;
      run(ds.g, 0.25, { skill: 0, aim: { x: ds.foe.x, y: ds.foe.y } }); // Shadow Step
      expect(ds.foe.open).toBeGreaterThan(2);

      const rn = clad("rainneedle");
      run(rn.g, 0.05, { dodge: true, x: 1 });
      expect(rn.g.me.garbCrit).toBeGreaterThan(0);
      rn.g.hitFoe(rn.foe, 100, null, false);
      expect(rn.g.events.some(e => e.k === "hit" && e.crit)).toBe(true);

      const nv = clad("nightveil");
      nv.g.hero.waits[0] = 3;
      nv.foe.health = 1;
      nv.g.hitFoe(nv.foe, 50, null, false);
      expect(nv.g.hero.waits[0]).toBe(0);
      expect(nv.g.hero.safe).toBeGreaterThan(0.8);
    }
  });
});
