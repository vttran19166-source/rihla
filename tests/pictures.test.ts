import { describe, expect, it } from "vitest";
import ART from "../src/content/art.json";
import { STAGES } from "../src/content/acts";
import { FOES } from "../src/content/foes";
import { Game } from "../src/core/game";
import { newProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { Mirror } from "../src/net/mirror";
import { PROTOCOL, slim, type ToClient } from "../src/net/protocol";
import { Room } from "../src/net/room";
import { pictureOfFoe, picturesFor } from "../src/render/pictures";
import { player } from "./helpers";

/** The map as the screen of a player in a party gets it. */
function together(stage: number): Mirror {
  const room = new Room("BCDFG", seeded(stage + 1)), profile = newProfile(); profile.hero = "wanderer"; let mirror: Mirror | null = null, id = 0;
  room.join(JSON.stringify({ k: "hello", v: PROTOCOL, name: "Test", key: "", me: slim(profile) }), text => { const m = JSON.parse(text) as ToClient; if (m.k === "welcome") id = m.id; if (m.k === "map") mirror = new Mirror(m, id, profile, () => {}); }, () => {});
  room.start(stage, 0); return mirror!;
}
describe("pictures of a map", () => {
  it("every raider and leader has its picture loaded before it is drawn, alone and in a party", () => {
    for (const s of STAGES) for (const g of [new Game(s, player(), 0, 3), together(s.index)]) {
      const leader = g.foes.some(f => f.boss); expect(leader, s.name).toBe(s.goal === "boss");
      const drawn = g.foes.flatMap(f => [pictureOfFoe(f), ...(f.def.split ? [FOES[f.def.split]!.art] : [])]);
      // also without the raiders that stand there now: more can come later
      for (const need of [picturesFor(g), picturesFor({ stage: g.stage, foes: [] })]) { for (const key of drawn) expect(need.has(key), `${s.name}: ${key}`).toBe(true); for (const key of need) expect(key in ART, key).toBe(true); }
    }
  });
});
