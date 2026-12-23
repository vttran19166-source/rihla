import { ACTS, GOAL_TEXT, STAGES } from "../content/acts";
import { BALANCE } from "../content/balance";
import { heroById, HEROES, RANK_MAX, TALENTS, type HeroId, type TalentId } from "../content/heroes";
import { AFFIXES, POWERS, RARITIES, SLOTS, type Rarity } from "../content/items";
import WORDS from "../content/words.json";
import type { Word } from "../core/game";
import { pointsFree, powerOf, raiseSkill, raiseTalent, sheetOf, xpNeeded } from "../core/hero";
import { baseOf, makeItem, nameOf, priceOf, scrapFor, slotOf, statsOf, upgradeCost, type Item } from "../core/items";
import { BAG_MAX, buyItem, heroOf, isOpen, nextStage, scrapAll, scrapItem, tierOpen, upgradeItem, wearItem, type Profile } from "../core/profile";
import { seeded, shuffle } from "../core/rng";
import { canSpeak, speak } from "../platform/device";
import { play } from "../platform/sound";
import { artUrl, faceOf, pictureOf } from "../render/art";
import { itemUrl, rarityColor } from "../render/shapes";
import { $, esc, icon } from "./dom";

export type PanelId = "bag" | "skills" | "menu" | "smith" | "trader" | "travel" | "hero" | "cook";
const TIERS = ["Story", "Hard", "Master"];
const cell = (i: Item | undefined, attrs: string, better = false, empty = "") => i ? `<button class="cell" ${attrs} style="--c:${rarityColor(i.rarity)}" aria-label="${esc(nameOf(i))}"><img src="${itemUrl(i)}" alt="">${i.up ? `<em>+${i.up}</em>` : ""}${better ? '<u aria-label="stronger">▲</u>' : ""}</button>` : `<button class="cell none" ${attrs} disabled>${empty}</button>`;

/** The windows of the game. Each is built from the profile, so nothing here can get out of step with it. */
export class Panels {
  open: PanelId | null = null; private chosen: Item | null = null; private act = -1; private stock: Item[] = []; private stockOf = ""; private wordAt: { word: Word; options: Word[]; done: string | null } | null = null; private sure = false;
  onChange = () => {}; onClose = () => {}; onTravel: (stage: number) => void = () => {}; onHero: (id: HeroId) => void = () => {}; onCamp = () => {}; inMap = () => false; onSound = () => {}; onReset = () => {};
  constructor(private root: HTMLElement, private profile: () => Profile) {}
  show(id: PanelId) { this.open = id; this.chosen = null; this.sure = false; if (id === "travel") this.act = nextStage(this.profile()).act; if (id === "cook") this.wordAt = null; this.paint(); play("open"); }
  close() { this.open = null; this.root.innerHTML = ""; this.onClose(); }
  private on(sel: string, run: (e: HTMLElement) => void) { this.root.querySelectorAll<HTMLElement>(sel).forEach(e => (e.onclick = () => run(e))); }
  private changed(ok: boolean, sound: "pick" | "level" | "open" = "pick") { play(ok ? sound : "no"); if (ok) this.onChange(); this.paint(); }
  paint() {
    if (!this.open) return;
    const scroll = this.root.querySelector(".body")?.scrollTop ?? 0, title = { bag: "Bag", skills: "Skills", menu: "Menu", smith: "Smithy", trader: "Trader", travel: "Travel", hero: "Hero tent", cook: "Cook" }[this.open], p = this.profile();
    this.root.innerHTML = `<section class="panel ${this.open}" role="dialog" aria-label="${title}"><header><h2>${title}</h2><p class="money"><span class="gold">${p.gold.toLocaleString("en")} gold</span><span class="scrap">${p.scrap} scrap</span></p><button class="x" aria-label="Close">${icon("close")}</button></header><div class="body">${this[this.open]()}</div></section>`;
    $(".body", this.root).scrollTop = scroll; const tab = this.root.querySelector<HTMLElement>('.tabs [aria-current]'); if (tab) tab.parentElement!.scrollLeft = tab.offsetLeft - 60; this.on(".x", () => this.close()); this.wire();
  }

  /* ---------- one item ---------- */
  private card(i: Item, actions: string, compare = true): string {
    const p = this.profile(), h = heroOf(p), old = h.worn[slotOf(i)], b = baseOf(i), s = statsOf(i), was: Partial<typeof s> = old && old !== i ? statsOf(old) : {}, wrong = b.hero && b.hero !== h.id, gap = wrong ? 0 : powerOf(h, i) - powerOf(h);
    const line = (name: string, k: "damage" | "health" | "armor") => (s[k] ? `<li><b>${s[k]}</b> ${name}${compare && old && old !== i && was[k] ? diff(s[k]! - was[k]!) : ""}</li>` : ""), diff = (n: number) => (Math.abs(n) < 0.05 ? "" : ` <span class="${n > 0 ? "up" : "down"}">${n > 0 ? "+" : "−"}${Math.abs(Math.round(n * 10) / 10)}</span>`);
    return `<article class="card" style="--c:${rarityColor(i.rarity)}"><div class="ttl"><img src="${itemUrl(i)}" alt=""><div><h3>${esc(nameOf(i))}</h3><p>${RARITIES[i.rarity]!.name} · level ${i.level}</p><p class="word"><bdi lang="ar">${b.ar}</bdi> ${b.tr}${canSpeak() ? ` <button class="say" data-say="${b.ar}" aria-label="Listen">${icon("sound")}</button>` : ""}</p></div></div>
      <ul>${line("damage", "damage")}${line("health", "health")}${line("armor", "armor")}${AFFIXES.filter(a => i.stats[a.id] && !(a.id === "health" || a.id === "armor")).map(a => `<li class="extra">${a.text(i.stats[a.id]!)}</li>`).join("")}${i.power ? `<li class="power">${POWERS[i.power].info}</li>` : ""}</ul>
      ${wrong ? `<p class="gap">Only for the ${heroById(b.hero!).name}</p>` : compare && old !== i ? `<p class="gap ${gap >= 0 ? "up" : "down"}">${gap >= 0 ? "+" : "−"}${Math.abs(gap)} power</p>` : ""}<div class="acts">${actions}</div></article>`;
  }
  private better(i: Item) { const h = heroOf(this.profile()), b = baseOf(i); return (!b.hero || b.hero === h.id) && powerOf(h, i) > powerOf(h); }

  private bag(): string {
    const p = this.profile(), h = heroOf(p), k = heroById(h.id), s = sheetOf(h), i = this.chosen, worn = !!i && h.worn[slotOf(i)] === i;
    const acts = i ? (worn ? '<button data-take>Take off</button>' : `<button class="main" data-wear ${baseOf(i).hero && baseOf(i).hero !== h.id ? "disabled" : ""}>Wear</button><button data-scrap>Scrap (+${scrapFor(i)})</button>`) : "";
    return `<div class="two"><div class="doll"><div class="slots">${SLOTS.map(x => cell(h.worn[x], `data-worn="${x}"`, false, x)).join("")}</div><div class="stand">${pictureOf(h.id, 118)}<b>${powerOf(h).toLocaleString("en")}</b><span>power</span></div></div>
      <dl class="stats"><div><dt>Damage</dt><dd>${Math.round(s.damage)}</dd></div><div><dt>Health</dt><dd>${s.health}</dd></div><div><dt>Hits reduced by</dt><dd>${Math.round(s.reduction * 100)}%</dd></div><div><dt>Critical</dt><dd>${Math.round(s.crit)}% × ${(1 + s.critPower / 100).toFixed(1)}</dd></div><div><dt>Attack speed</dt><dd>+${Math.round(s.haste)}%</dd></div><div><dt>Skill damage</dt><dd>+${Math.round(s.skill)}%</dd></div></dl></div>
      ${i ? this.card(i, acts, !worn) : `<p class="hint">Tap an item to see it. ▲ means stronger for the ${k.name}.</p>`}
      <div class="row"><h3>Items ${p.bag.length}/${BAG_MAX}</h3><button data-best>Wear best</button><button data-junk="1">Scrap common and fine</button></div>
      <div class="grid">${[...p.bag].sort((a, b) => b.rarity - a.rarity || b.level - a.level).map(x => cell(x, `data-uid="${x.uid}" ${x === i ? 'aria-current="true"' : ""}`, this.better(x))).join("") || '<p class="hint">Your bag is empty. Raiders, chests and captains drop equipment.</p>'}</div>
      <label class="auto">Found items that become scrap at once <select id="auto"><option value="-1">None</option><option value="0">Common</option><option value="1">Common and fine</option><option value="2">Up to rare</option></select></label>`;
  }
  private skills(): string {
    const h = heroOf(this.profile()), k = heroById(h.id), free = pointsFree(h);
    const pips = (n: number) => `<i class="pips">${Array.from({ length: RANK_MAX }, (_, i) => `<u class="${i < n ? "on" : ""}"></u>`).join("")}</i>`;
    return `<p class="lead"><b>${free}</b> ${free === 1 ? "point" : "points"} to spend. You get one every level.</p><h3>${k.name}</h3><div class="list">${k.skills.map(s => { const r = h.ranks[s.id] ?? 0, locked = h.level < s.unlock; return `<div class="sk ${locked ? "locked" : ""}"><span class="ic">${icon(s.id)}</span><div><b>${s.name}</b><p>${s.info}</p><p class="small">${locked ? `Opens at level ${s.unlock}` : `${Math.round(s.mult * (1 + 0.18 * r) * 100)}% damage · ${s.cost} vigor · ${s.cooldown} s`}</p>${pips(r)}</div><button data-skill="${s.id}" ${!free || locked || r >= RANK_MAX ? "disabled" : ""} aria-label="Raise ${s.name}">+</button></div>`; }).join("")}</div>
      <h3>Talents</h3><div class="list">${TALENTS.map(t => { const r = h.talents[t.id] ?? 0; return `<div class="sk"><div><b>${t.name}</b><p>${t.info(Math.max(1, r))}${r ? "" : " per point"}</p>${pips(r)}</div><button data-talent="${t.id}" ${!free || r >= RANK_MAX ? "disabled" : ""} aria-label="Raise ${t.name}">+</button></div>`; }).join("")}</div><div class="row"><button data-reset>Take all points back</button></div>`;
  }
  private smith(): string {
    const p = this.profile(), h = heroOf(p), i = this.chosen, c = i ? upgradeCost(i) : null, worn = SLOTS.flatMap(s => (h.worn[s] ? [h.worn[s]!] : []));
    return `<p class="lead">Improve what you wear with gold and scrap. Each step adds ${Math.round(BALANCE.upgradeStep * 100)}% to its main values.</p><div class="grid">${worn.map(x => cell(x, `data-uid="${x.uid}" ${x === i ? 'aria-current="true"' : ""}`)).join("") || '<p class="hint">You are not wearing anything yet.</p>'}</div>${i && c ? this.card(i, i.up >= BALANCE.upgradeMax ? "<p>Fully improved</p>" : `<button class="main" data-up ${p.gold < c.gold || p.scrap < c.scrap ? "disabled" : ""}>Improve to +${i.up + 1}: ${c.gold} gold, ${c.scrap} scrap</button>`, false) : worn.length ? '<p class="hint">Choose an item to improve.</p>' : ""}`;
  }
  private trader(): string {
    const p = this.profile(), h = heroOf(p), beaten = Object.values(p.cleared).reduce((a, b) => a + b, 0), level = Math.max(1, Math.min(h.level, nextStage(p).level + BALANCE.tierLevels[p.tier]!)), key = `${h.id}-${beaten}`;
    // new goods after every newly beaten map; the player sees exactly what is for sale
    if (this.stockOf !== key) { this.stockOf = key; const rng = seeded(beaten * 97 + h.id.length * 13 + 5); this.stock = Array.from({ length: 6 }, (_, n) => makeItem(level, h.id, rng, { least: (n === 0 ? 2 : n < 4 ? 1 : 0) as Rarity, slot: n === 0 ? "weapon" : undefined })); }
    const i = this.chosen;
    return `<p class="lead">You always see exactly what you buy. New goods after each map you beat for the first time.</p><div class="goods">${this.stock.map(x => `<div>${cell(x, `data-uid="${x.uid}" ${x === i ? 'aria-current="true"' : ""}`, this.better(x))}<span>${priceOf(x)} gold</span></div>`).join("")}</div>${i ? this.card(i, `<button class="main" data-buy ${p.gold < priceOf(i) ? "disabled" : ""}>Buy for ${priceOf(i)} gold</button>`) : '<p class="hint">Tap something to look at it.</p>'}`;
  }
  private travel(): string {
    const p = this.profile(), a = ACTS[this.act]!, next = nextStage(p), done = (id: string) => (p.cleared[id] ?? 0) > p.tier;
    const spots = [[14, 74], [31, 44], [48, 70], [62, 36], [76, 66], [88, 32]];
    return `<nav class="tabs" aria-label="Regions">${ACTS.map((x, i) => `<button data-act="${i}" ${i === this.act ? 'aria-current="true"' : ""} ${isOpen(p, i * 6) ? "" : "disabled"}>${x.name}</button>`).join("")}</nav>
      <div class="region" style="background-image:url('${artUrl(`sky${a.sky}`)}')"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${spots.map(s => s.join()).join(" ")}"/></svg>${a.maps.map((m, i) => { const s = STAGES[this.act * 6 + i]!, open = isOpen(p, s.index); return `<button class="node ${m.goal === "boss" ? "bossy" : ""} ${done(s.id) ? "done" : ""} ${s === next ? "next" : ""}" style="left:${spots[i]![0]}%;top:${spots[i]![1]}%" data-go="${s.index}" ${open ? "" : "disabled"} aria-label="${m.name}">${m.goal === "boss" ? faceOf(a.boss, 52) : i + 1}</button>`; }).join("")}<p class="where"><b>${a.name}</b> <bdi lang="ar">${a.ar}</bdi></p></div>
      <p class="lead">${a.about}</p><div class="list">${a.maps.map((m, i) => { const s = STAGES[this.act * 6 + i]!, open = isOpen(p, s.index); return `<div class="sk ${open ? "" : "locked"}"><div><b>${m.name}${done(s.id) ? " ✓" : ""}</b><p>${GOAL_TEXT[m.goal]} · level ${s.level + BALANCE.tierLevels[p.tier]!}</p></div><button class="${s === next ? "main" : ""}" data-go="${s.index}" ${open ? "" : "disabled"}>Go</button></div>`; }).join("")}</div>
      <div class="row"><h3>Difficulty</h3>${TIERS.map((t, i) => `<button data-tier="${i}" ${p.tier === i ? 'aria-current="true"' : ""} ${tierOpen(p, i) ? "" : "disabled"}>${t}</button>`).join("")}</div><p class="small">Beat all 30 maps to open the next difficulty, with stronger raiders and better loot.</p>`;
  }
  private hero(): string {
    const p = this.profile();
    return `<p class="lead">Each hero has their own level and equipment. Gold, scrap and the bag are shared.</p><div class="heroes">${HEROES.map(h => { const s = p.heroes[h.id]; return `<button data-hero="${h.id}" ${p.hero === h.id ? 'aria-current="true"' : ""}>${pictureOf(h.id, 112)}<b>${h.name}</b><span>${h.about}</span><em>Level ${s.level}</em></button>`; }).join("")}</div>`;
  }
  private cook(): string {
    const p = this.profile(), known = (WORDS as Word[]).filter(w => p.words[w.ar]), w = this.wordAt;
    return `<p class="lead">The cook knows a word for everything. Each right answer pays 3 scrap.</p>${w ? this.question(w.word, w.options, w.done) + (w.done ? '<div class="row"><button class="main" data-word>Another word</button></div>' : "") : '<div class="row"><button class="main" data-word>Ask me a word</button></div>'}<h3>Your words: ${known.length} of ${WORDS.length}</h3><div class="words">${known.map(x => `<button data-say="${x.ar}"><bdi lang="ar">${x.ar}</bdi><span>${x.tr}</span><b>${x.pic} ${esc(x.en)}</b></button>`).join("") || '<p class="hint">Words you answer right at word chests are collected here.</p>'}</div>`;
  }
  question(word: Word, options: Word[], done: string | null = null): string { return `<div class="quiz"><p class="big"><bdi lang="ar">${word.ar}</bdi></p>${canSpeak() ? `<button class="say" data-say="${word.ar}" aria-label="Listen">${icon("sound")}</button>` : ""}<div class="options">${options.map(o => `<button data-answer="${o.ar}" ${done ? "disabled" : ""} class="${done ? (o.ar === word.ar ? "right" : o.ar === done ? "wrong" : "") : ""}"><i>${o.pic}</i>${esc(o.en)}</button>`).join("")}</div>${done ? `<p class="answer"><bdi lang="ar">${word.ar}</bdi> (${word.tr}) means <b>${esc(word.en)}</b></p>` : ""}</div>`; }
  private menu(): string {
    const p = this.profile(), h = heroOf(p);
    return `<p class="lead">${heroById(h.id).name}, level ${h.level}${h.level < BALANCE.levelMax ? `: ${h.xp}/${xpNeeded(h.level)} XP` : ""}</p><div class="stack">${this.inMap() ? '<button class="main" data-camp>Back to camp (keep your loot)</button>' : ""}<button data-sound>Sound effects: ${p.sound ? "on" : "off"}</button><button data-shake>Screen shake: ${p.shake ? "on" : "off"}</button></div>
      <h3>Controls</h3><table><tr><th></th><th>Keyboard and mouse</th><th>Touch</th></tr><tr><td>Walk</td><td>WASD or arrows</td><td>Left thumb, anywhere</td></tr><tr><td>Attack</td><td>Hold left mouse button or J</td><td>Hold the big button</td></tr><tr><td>Skills</td><td>1 2 3 4, right mouse button</td><td>Round buttons</td></tr><tr><td>Dodge</td><td>Space</td><td>Arrow button</td></tr><tr><td>Potion</td><td>Q</td><td>Flask</td></tr><tr><td>Use</td><td>E</td><td>Button in the middle</td></tr><tr><td>Bag, skills</td><td>I, K</td><td>Buttons on the side</td></tr></table>
      <h3>Good to know</h3><p>Red shapes on the ground show where a hit will land. Walk out, or dodge right through it.</p><p>Basic attacks give vigor. Skills use it.</p><div class="row"><button class="danger" data-wipe>${this.sure ? "Tap again to delete everything" : "Start over"}</button></div>`;
  }

  private wire() {
    const p = this.profile(), h = heroOf(p), find = (uid: string) => [...p.bag, ...this.stock, ...Object.values(h.worn)].find(i => String(i!.uid) === uid) ?? null, choose = (i: Item | null) => { this.chosen = this.chosen === i ? null : i; play("click"); this.paint(); this.root.querySelector(".card")?.scrollIntoView({ block: "nearest" }); };
    this.on("[data-uid]", e => choose(find(e.dataset.uid!))); this.on("[data-worn]", e => choose(h.worn[e.dataset.worn as "weapon"] ?? null)); this.on("[data-say]", e => speak(e.dataset.say!));
    const i = this.chosen;
    this.on("[data-wear]", () => this.changed(wearItem(p, i!))); this.on("[data-scrap]", () => { const ok = scrapItem(p, i!); this.chosen = null; this.changed(ok); });
    this.on("[data-take]", () => { if (p.bag.length >= BAG_MAX) return this.changed(false); delete h.worn[slotOf(i!)]; p.bag.push(i!); this.changed(true); });
    this.on("[data-best]", () => { let n = 0; for (const x of [...p.bag]) if (this.better(x) && wearItem(p, x)) n++; this.chosen = null; this.changed(n > 0); }); this.on("[data-junk]", () => { this.chosen = null; const keep = p.bag.filter(x => x.rarity <= 1 && this.better(x)); p.bag = p.bag.filter(x => !keep.includes(x)); const n = scrapAll(p, 1); p.bag.push(...keep); this.changed(n > 0); });
    const auto = this.root.querySelector<HTMLSelectElement>("#auto"); if (auto) { auto.value = String(p.autoScrap); auto.onchange = () => { p.autoScrap = Number(auto.value); this.onChange(); }; }
    this.on("[data-skill]", e => this.changed(raiseSkill(h, e.dataset.skill!), "level")); this.on("[data-talent]", e => this.changed(raiseTalent(h, e.dataset.talent as TalentId), "level")); this.on("[data-reset]", () => { h.ranks = {}; h.talents = {}; this.changed(true); });
    this.on("[data-up]", () => this.changed(upgradeItem(p, i!), "level")); this.on("[data-buy]", () => { const ok = buyItem(p, i!); if (ok) { this.stock = this.stock.filter(x => x !== i); this.chosen = null; } this.changed(ok); });
    this.on("[data-act]", e => { this.act = Number(e.dataset.act); play("click"); this.paint(); }); this.on("[data-go]", e => { play("open"); this.onTravel(Number(e.dataset.go)); }); this.on("[data-tier]", e => { p.tier = Number(e.dataset.tier); this.act = nextStage(p).act; this.changed(true); });
    this.on("[data-hero]", e => this.onHero(e.dataset.hero as HeroId)); this.on("[data-camp]", () => this.onCamp()); this.on("[data-sound]", () => { p.sound = !p.sound; this.onSound(); this.changed(true); }); this.on("[data-shake]", () => { p.shake = !p.shake; this.onSound(); this.changed(true); });
    this.on("[data-wipe]", () => { if (this.sure) return this.onReset(); this.sure = true; this.paint(); });
    this.on("[data-word]", () => { const all = shuffle(WORDS as Word[], Math.random), word = all.sort((a, b) => (p.words[a.ar] ?? 0) - (p.words[b.ar] ?? 0))[0]!, others = shuffle(WORDS as Word[], Math.random).filter((o, n, l) => o.en !== word.en && o.pic !== word.pic && l.findIndex(x => x.en === o.en || x.pic === o.pic) === n).slice(0, 2); this.wordAt = { word, options: shuffle([word, ...others], Math.random), done: null }; this.paint(); });
    if (this.open === "cook") this.on("[data-answer]", e => { const w = this.wordAt!; w.done = e.dataset.answer!; const right = w.done === w.word.ar; if (right) { p.words[w.word.ar] = (p.words[w.word.ar] ?? 0) + 1; p.scrap += 3; } speak(w.word.ar); play(right ? "win" : "no"); this.onChange(); this.paint(); });
  }
}
