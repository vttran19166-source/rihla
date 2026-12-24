import { describe, expect, it } from "vitest";
import ART from "../src/content/art.json";
import { STAGES } from "../src/content/acts";
import PHRASES from "../src/content/phrases.json";
import { ACTORS, HIDDEN, SCENES } from "../src/content/story";
import WORDS from "../src/content/words.json";
import { newProfile, readProfile } from "../src/core/profile";
import { seeded } from "../src/core/rng";
import { pronounce } from "../src/core/script";
import { canWatch, dueScenes, readActs, readPlace, sawScene, scenesOf } from "../src/core/story";
import { PROTOCOL, readMessage, slim, type ToClient } from "../src/net/protocol";
import { Room, TIMES } from "../src/net/room";
import { player } from "./helpers";

const FIGURES = ["walk", "run", "turn", "hop", "strike", "hit", "burst", "take", "drop"];
describe("the story", () => {
  it("every map has a scene before it, and every leader one after the fight", () => {
    for (const s of STAGES) { expect(scenesOf(s.index, "before").length, s.name).toBe(s.index ? 1 : 2); expect(scenesOf(s.index, "after").length, s.name).toBe(s.goal === "boss" ? 1 : 0); }
    expect(new Set(SCENES.map(s => s.id)).size).toBe(SCENES.length); expect(SCENES).toHaveLength(36);
  });
  it("whoever speaks or does something is there, and has a picture", () => {
    for (const s of SCENES) {
      const cast = s.cast.map(readPlace), props = s.props.map(readPlace), ids = cast.map(c => c.id); expect(new Set(ids).size, s.id).toBe(ids.length); for (const p of [...cast, ...props]) expect(Number.isFinite(p.x) && Number.isFinite(p.depth) && Number.isFinite(p.look), `${s.id}: ${p.id}`).toBe(true);
      for (const c of cast) { const a = ACTORS[c.kind]; expect(a, `${s.id}: ${c.id}`).toBeTruthy(); if (c.id !== "hero") expect(a!.art in ART, c.id).toBe(true); }
      for (const h of HIDDEN[s.id] ?? []) expect(ids).toContain(h);
      for (const [who, , , acts] of s.lines) { if (who) expect(ids, s.id).toContain(who); for (const a of readActs(acts)) { if (FIGURES.includes(a.does)) expect(ids, `${s.id}: ${a.does} ${a.who}`).toContain(a.who); if (a.does === "open" || a.does === "fall") expect(props.map(p => p.id), s.id).toContain(a.who); if (a.does === "walk" || a.does === "run") expect(Number.isFinite(a.to), s.id).toBe(true); } }
    }
  });
  it("the Arabic is easy: short lines with all vowel marks", () => {
    for (const s of SCENES) for (const [, ar, en] of s.lines) {
      expect(ar, en).toMatch(/^[\u0621-\u0652 ،؟.!:]+$/); expect(ar.split(" ").length, ar).toBeLessThanOrEqual(8); expect(en).toBeTruthy(); expect(en, "no Arabic").not.toMatch(/[\u0600-\u06ff]/);
      // a letter without a mark is long, silent, part of the article or the last one
      for (const w of ar.replace(/[،؟.!:]/g, "").split(" ")) expect(w.replace(/ال(?=.)/, "").replace(/[اىآ]/g, "").replace(/(?<=[\u064b-\u0652])[وي](?![\u064b-\u0652])/g, "").replace(/[\u0621-\u064a][\u064b-\u0652]*$/, ""), w).not.toMatch(/[\u0621-\u064a](?![\u064b-\u0652])/);
    }
  });
  it("the pronunciation is the one that the words of the game have", () => {
    const wrong = [...WORDS, ...PHRASES].filter(w => pronounce(w.ar).replace("?", "") !== w.tr); expect(wrong.length, wrong.map(w => w.tr).join(", ")).toBeLessThanOrEqual(10);
    expect(pronounce("الْحَدِيقَةُ لِلْجَمِيع.")).toBe("al-ḥadīqatu li-l-jamīʿ."); expect(pronounce("الشَّمْسُ وَالْقَمَر")).toBe("ash-shamsu wa-l-qamar"); expect(pronounce("شُكْرًا! وَلَكِنْ هَذَا كَثِير!")).toBe("shukran! wa-lākin hādhā kathīr!");
    for (const s of SCENES) for (const [, ar] of s.lines) expect(pronounce(ar), ar).toMatch(/^[a-zāīūʾʿḥṣḍṭẓ ,.!?:-]+$/);
  });
  it("a scene plays once by itself, and never when the story is off", () => {
    const p = newProfile(); expect(dueScenes(p, 0, "before").map(s => s.id)).toEqual(["start", "oasis-1"]); sawScene(p, "start"); sawScene(p, "start"); sawScene(p, "oasis-1"); expect(p.story).toHaveLength(2); expect(dueScenes(p, 0, "before")).toEqual([]); expect(dueScenes(p, 5, "after")).toHaveLength(1); p.scenes = false; expect(dueScenes(p, 5, "after")).toEqual([]);
  });
  it("the book has the scenes the road has led to, also for a save from before", () => {
    const p = newProfile(), open = () => SCENES.filter(s => canWatch(p, s)).map(s => s.id); expect(open()).toEqual(["start", "oasis-1"]); for (const s of STAGES.slice(0, 6)) p.cleared[s.id] = 1; expect(open()).toHaveLength(9); expect(open()).toContain("oasis-6-end"); expect(open()).toContain("dunes-1");
    const old = JSON.parse(JSON.stringify(p)); delete old.story; delete old.scenes; expect(readProfile(old)).toMatchObject({ story: [], scenes: true }); expect(readProfile({ ...old, story: ["start", "start", "nothing", 4], scenes: false })).toMatchObject({ story: ["start"], scenes: false });
  });
  it("in a party whoever watches is safe, for a while and once on a map, until the first step", () => {
    const room = new Room("BCDFG", seeded(1)), send = (seat: NonNullable<ReturnType<Room["join"]>>, m: object) => room.receive(seat, JSON.stringify(m)); const seat = room.join(JSON.stringify({ k: "hello", v: PROTOCOL, name: "Test", key: "", me: slim(player()) }), (t: string) => void (JSON.parse(t) as ToClient), () => {})!;
    const hero = () => room.game.playerOf(seat.id)!.hero, wait = (s: number) => { for (let t = 0; t < s; t += 0.1) { seat.budget = 100; send(seat, { k: "ping", c: 1 }); room.tick(0.1); } }, still = { k: "i", n: 1, x: 0, y: 0, a: false, s: -1, d: false, p: false, q: -1, g: -1, u: -1, aim: null, foe: 0 };
    expect(readMessage('{"k":"story","on":1}')).toEqual({ k: "story", on: false }); room.start(0, 0); send(seat, { k: "story", on: true }); wait(20); send(seat, still); wait(1); expect(hero().safe).toBeGreaterThan(0);
    send(seat, { ...still, x: 1 }); wait(2); expect(hero().safe).toBe(0); send(seat, { k: "story", on: true }); wait(1); expect(hero().safe).toBe(0);
    room.start(0, 0); send(seat, { k: "story", on: true }); wait(TIMES.story + 2); expect(hero().safe).toBe(0);
  });
});
