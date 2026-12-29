import { listed, T } from "../lang";
import { ACTIONS, actionsOf, bind, canBind, keyMap, keyName, type ActionId } from "../core/keys";
import { gainOf } from "../core/rewards";
import { CALL } from "../content/calls";
import { canListen, NO_MIC } from "../platform/voice";
import { CRAFT, CRAFT_LEVELS } from "../content/crafts";
import { GADGET, GADGET_STEPS, GADGETS, type GadgetId } from "../content/gadgets";
import { readTwists, STAR, STAR_STEPS, starsOf, TWISTS, type TwistId } from "../content/twists";
import { choicesOf, craftAt, craftFree, raiseCraft } from "../core/crafts";
import { gadgetLevel, gadgetPower, toggleGadget } from "../core/gadgets";
import { PLAYS, playsLeft } from "../core/plays";
import { canTwist, takeOff } from "../core/profile";
import { ACTS, GOAL_TEXT, levelForStars, STAGES } from "../content/acts";
import { BALANCE, EARLY } from "../content/balance";
import { heroById, HEROES, RANK_MAX, TALENTS, type HeroId, type TalentId } from "../content/heroes";
import { AFFIXES, POWERS, RARITIES, SLOT_NAMES, SLOTS, type Rarity, type Slot } from "../content/items";
import { bonusText, DYES, SET_STEPS, STYLES } from "../content/styles";
import { passiveText, starStrength, STAR_TEXT, STARS, unitById, UNITS, type UnitKind } from "../content/units";
import { plotById, PLOT_LEVELS, PLOTS, TRIPS, VILLAGE, type PlotId, type TripKind } from "../content/village";
import { BUILD_LEVELS, BUILDINGS, GOODS, isGood, OASIS_FULL, type BuildId, type GoodId } from "../content/oasis";
import { anyToRaise, builtLevel, canRaise, canSwap, mapsBeaten, mapsFor, mayRaise, oasisSize, raiseCost, swap, swapRate, wordPay, wordsFor } from "../core/oasis";
import { buildingUrl } from "../render/oasis";
import { build, canBuild, canSend, greet, harvest, lessonPay, lives, plotCost, plotLevel, plotMost, putAway, rescues, send, storeSize, takeOut, tripBrings, tripSlots, waits } from "../core/village";
import { canHire, canMerge, canMergeUnit, countOf, hire, hireCost, mergeAllUnits, mergeNeed, mergeCost, mergeGroups, mergeItems, mergeUnit, mergeWith, starOf, teamBonus, teamSize, toggleTeam } from "../core/merge";
import { deepest, deepOpen, startsOf } from "../core/deep";
import { DEEP, DEEP_ID, floorStage } from "../content/deep";
import { Deepest } from "./deepest";
import { floorAhead } from "./stairs";
import { garbById, garbEarlyMapsOf, garbEarlyOn, garbHomesOn, garbHuntsOn, garbsOn, garbStepOn, garbValue, type ClassArmor, type GarbId } from "../content/classarmor";
import { huntChance } from "../core/hunt";
import { earlyMapsOf, earlyOn, EDGES, levelsUp, mapsOf, homesOn, huntsOn, passiveValue, plainOn, raresOn, stepOn, stepsOf, weaponById, WEAPONS, type WeaponId, type WeaponType } from "../content/weapons";
import { armOf, pointsFree, pointsSpent, powerOf, practiceOf, raiseSkill, raiseTalent, setsOf, skillPower, skillWait, xpNeeded } from "../core/hero";
import { arabicOf, baseOf, baseOfGarb, baseOfType, fits, levelFor, makeItem, nameOf, oddsOf, plainName, priceOf, scrapFor, slotOf, styleOf, upgradeCost, type Item } from "../core/items";
import { heroGauges, itemGauges } from "../core/gauges";
import { STRENGTHS, strengthsOf } from "../core/strengths";
import { dressed } from "../core/look";
import { BAG_MAX, bagPrice, biggerBag, buyItem, canHide, canWear, cookOne, hasLook, heroOf, isOpen, isReached, lookBase, nextStage, repairAll, repairAllCost, scrapAll, scrapItem, setDye, setLook, tierOpen, tooLow, upgradeItem, wearItem, type Profile } from "../core/profile";
import { goTogether, isPrecious, ofRarity, scrapSeveral, storeRoom, storeSeveral } from "../core/several";
import { costOf, type Deal, type Market } from "../core/market";
import { seeded } from "../core/rng";
import { SCENES, type StoryScene } from "../content/story";
import { canWatch } from "../core/story";
import { ARROW, arrowGold, ARROWS, BUNDLE, TIP, type ArrowId } from "../content/arrows";
import { canMake, knowsArrow, loadArrow, makeArrows, usesArrows } from "../core/arrows";
import { SUPPLIES, SUPPLY, STOCK_MAX, supplyGold, type SupplyId } from "../content/supplies";
import { BOUNTY_KINDS, bountyDone, bountyPay, claim } from "../core/bounties";
import { account, ALONE } from "../platform/account";
import { applyText, TEXT_SIZES, textStep, canFill, canSpeak, dayNow, filled, fillScreen, recall, remember, speak } from "../platform/device";
import type { Word } from "../core/game";
import { ARABIC as LEVELS } from "../content/arabic";
import { ALL, answered, backIn, dueWords, knows, metWords, pickWord, questionFor, sealOf, TAUGHT, type Question, wordOf } from "../core/words";
import { questionView, wireQuestion } from "./quiz";
import { facing } from "./talk";
import { personById, type PersonId } from "../content/talks";
import { wantsTalk } from "../core/talks";
import { dailyOpen } from "../core/daily";
import type { Daily } from "./daily";
import type { Party } from "./party";
import { play } from "../platform/sound";
import { iconUrl, itemUrl } from "../render/armor";
import { artUrl, faceOf, pictureOf } from "../render/art";
import { BOSSES, FOES } from "../content/foes";
import { GOOD } from "../content/matchups";
import { guestLevel, guestsOf } from "../core/team";
import { heroView } from "../render/rig";
import { rarityColor } from "../render/shapes";
import { backText, bars, coins, pips, price, tabs, languagePick, wireLanguage, type Money } from "./parts";
import { $, esc, icon } from "./dom";
import { emblem, SUPPLY_ART } from "./icons";
import { wordPic } from "./wordart";

/** Where a type of weapon or class armor is found, in words. */
const listMaps = (levels: number[]) => { const n = levels.map(l => STAGES[l - 1]!.name); return n.length > 3 ? `${n[0]}, ${n[1]} and ${n.length - 2} more maps` : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`; };
const placesOf = (id: WeaponId) => listMaps(mapsOf(id));
const placesOfGarb = (g: ClassArmor) => listMaps(g.maps);
const armPic = (w: WeaponType) => `<img src="${iconUrl(baseOfType(w.id), { style: 0, rarity: 1, dye: null })}" alt="${w.name}" title="${w.name}, ${heroById(w.hero).name}">`;
const garbPic = (g: ClassArmor) => `<img src="${iconUrl(baseOfGarb(g.id), { style: g.style, rarity: g.hard ? 3 : 2, dye: null, garb: g.id })}" alt="${g.name}" title="${g.name}, ${heroById(g.hero).name}">`;
/** Where harder play brings it earlier than that, in words. */
const earlyText = (one: string[], two: string[]) => (one.length ? `<p>Earlier with a challenge of ${EARLY.stars[0]} ★ or on Hard: ${one.join(", ")}.${two.length ? ` With ${EARLY.stars[1]} ★ or on Master: ${two.join(", ")}.` : ""}</p>` : "");
const earlyOf = (id: WeaponId) => earlyText(earlyMapsOf(id, 1).map(l => STAGES[l - 1]!.name), earlyMapsOf(id, 2).map(l => STAGES[l - 1]!.name));
const earlyOfGarb = (id: GarbId) => earlyText(garbEarlyMapsOf(id, 1).map(l => STAGES[l - 1]!.name), garbEarlyMapsOf(id, 2).map(l => STAGES[l - 1]!.name));
export type PanelId = "bag" | "skills" | "menu" | "smith" | "trader" | "travel" | "hero" | "cook" | "looks" | "units" | "party" | "hall" | "tasks" | "gadgets" | "challenge" | "village" | "story" | "area" | "keys" | "market" | "oasis" | "daily" | "deep";
/** What a window can spend, shown at its top. */
const MONEY: Partial<Record<PanelId, Money[]>> = { bag: ["gold", "scrap"], smith: ["gold", "scrap"], trader: ["gold"], market: ["gold"], cook: ["gold", "herbs"], units: ["gold"], village: ["gold", "scrap", "herbs"], tasks: ["gold", "herbs"], oasis: ["wood", "seeds", "water"] };
const TIERS = ["Story", "Hard", "Master"];
/** Titles of the windows, and short names of the classes for small places. */
const ARABIC: Record<PanelId, string> = { bag: "الْحَقِيبَة", skills: "الْمَهَارَات", menu: "الْقَائِمَة", smith: "الْحَدَّاد", trader: "التَّاجِر", travel: "السَّفَر", hero: "الْخَيْمَة", cook: "الطَّبَّاخ", looks: "الْمَلَابِس", units: "الرِّفَاق", party: "اللَّعِبُ مَعًا", hall: "الْكُنُوز", tasks: "لَوْحَةُ الْأَعْمَال", gadgets: "الْأَدَوَات", challenge: "التَّحَدِّي", village: "الْقَرْيَة", story: "الْقِصَّة", area: "الْخَرِيطَة", keys: "الْمَفَاتِيح", market: "السُّوق", oasis: "الْوَاحَة", daily: "الْيَوْم", deep: DEEP.ar };
const SHORT: Record<HeroId, string> = { wanderer: T("Sword//short"), archer: T("Archer//short"), breaker: T("Heavy//short"), guide: T("Support//short"), assassin: T("Assassin//short") };
/** An item in a list. Its level always shows; a weapon of another class says whose it is. */
const cell = (i: Item | undefined, attrs: string, better = false, empty = "", hero?: HeroId, low = 99) => i ? `<button class="cell r${i.rarity}" ${attrs} style="--c:${rarityColor(i.rarity)}" aria-label="${esc(nameOf(i))}, level ${i.level}"><img src="${itemUrl(i)}" alt=""><b class="lv ${low < levelFor(i) ? "high" : ""}">${i.level}</b>${(i.wear ?? 0) > BALANCE.wearFree ? `<small class="torn" aria-label="worn ${i.wear}%"><q style="width:${100 - i.wear!}%"></q></small>` : ""}${hero && !fits(i, hero) ? `<small class="for">${SHORT[baseOf(i).hero!]}</small>` : ""}${i.up ? `<em>+${i.up}</em>` : ""}${i.sealed ? `<s>${icon("lock")}</s>` : ""}${better ? `<u aria-label="${T("stronger")}">▲</u>` : ""}</button>` : `<button class="cell none" ${attrs} disabled>${empty}</button>`;
/** The two ways to walk with a mouse and keyboard. On a phone both work the same. */
export const arabicCards = (now?: number | null) => `<div class="walkpick levels1">${LEVELS.map((a, i) => `<button data-arabic="${i}" ${now === i ? 'aria-current="true"' : ""}><span class="pips" aria-hidden="true">${LEVELS.map((_, k) => `<u class="${k <= i ? "on" : ""}"></u>`).join("")}</span><b>${a.name}</b><span>${a.about}</span></button>`).join("")}</div>`;
export const walkCards = (now?: "click" | "keys") => `<div class="walkpick">${([["click", "walk", "Click to walk", "Right-click the ground to walk and click a raider to attack. Skills are Q W E R."], ["keys", "keysicon", "Walk with WASD", "Your left hand walks, the mouse aims and attacks. Skills are 1 2 3 4."]] as const).map(([id, pic, name, text]) => `<button data-walk="${id}" ${now === id ? 'aria-current="true"' : ""}>${icon(pic)}<b>${name}</b><span>${text}</span></button>`).join("")}</div>${matchMedia("(pointer: coarse)").matches ? '<p class="small">On a touch screen you walk with your left thumb, or tap where you want to go. This choice is for a mouse and keyboard.</p>' : ""}`;
/** The places for equipment in the bag, in this order next to the hero. */
const BODY: Slot[] = ["weapon", "helmet", "shoulders", "armor", "gloves", "cloak", "belt", "legs", "boots"];

/** The windows of the game. Each is built from the profile, so nothing here can get out of step with it. */
export class Panels {
  open: PanelId | null = null; private chosen: Item | null = null; private act = -1; private stock: Item[] = []; private stockOf = ""; private asked: { q: Question; done: string | null } | null = null; /** Opens a sealed find, or asks the words of the gate. */ onOpen: (i: Item) => void = () => {}; onLearn = () => {}; pick(i: Item) { this.picked = null; this.chosen = i; this.paint(); } /** The items of the bag that are selected; null while one is tapped at a time. */ private picked: Set<Item> | null = null; private sure = false; private place: Slot = "helmet"; private act2 = ""; private mode: "" | "merge" | "craft" | "arrows" = ""; /** The map and the twists of a challenge. */ private dare = 0; private twists = new Set<TwistId>(); private note = "";
  /** Puts an item on the ground. */ onDrop: (i: Item) => boolean = () => false; onLesson = () => {}; onQuest: (at: number) => void = () => {};
  /** The word was right: the pay of a quest. */ pay(at: number) { const p = this.profile(), b = p.bounties[at]; if (!b) return; const pay = bountyPay(b), up = claim(p, at, Math.random); this.note = up < 0 ? "" : `Paid: ${pay.xp.toLocaleString("en")} XP, ${pay.gold} gold and ${pay.herbs} herbs.${up > 0 ? ` You are now level ${heroOf(p).level}!` : ""}`; this.changed(up >= 0, "level"); } onBuilt = () => {}; private plot: PlotId = "farm"; private going: { unit: string; star: number } | null = null; private dragged = 0;
  /** One place of the village. */ visit(id: PlotId) { this.plot = id; this.going = null; this.show("village"); }
  onChange = () => {}; onClose = () => {}; onTravel: (stage: number, twists?: TwistId[]) => void = () => {}; onHero: (id: HeroId) => void = () => {}; onCamp = () => {}; inMap = () => false; onSound = () => {}; onReset = () => {}; onAccount = () => {};
  /** What is open inside a window: lines, the explanation, the tapped companion, gadget, hero or raider, the place on the map, and the words of the cook. */
  private folds = new Set<string>(); private help = false; private who = ""; private spot = -1; private words = false; private foot = "";
  constructor(private root: HTMLElement, private profile: () => Profile, private friends: Party, private today: Daily) { today.onChange = () => { if (this.open === "daily") this.paint(); }; this.deeps.onChange = () => { const box = this.root.querySelector("[data-deepest]"); if (box) box.innerHTML = this.deeps.view(); }; addEventListener("keydown", e => this.heard(e), true); }
  private party() { return this.friends.view(); }
  private daily() { return this.today.view(!this.friends.link); }
  /** Sets out for the dungeon of the day. */ onDaily: () => void = () => {};
  /** Only the host sets out; the others suggest. */
  private get goes() { return this.friends.hosting ? "Go" : "Suggest"; }
  /** Talks with somebody in the camp. */ onTalk: (who: PersonId) => void = () => {};
  /** Plays a scene of the story. */ onScene: (id: string) => void = () => {};
  show(id: PanelId, act?: number) { this.open = id; this.chosen = null; this.picked = null; this.sure = false; this.note = ""; this.mode = ""; this.who = ""; this.help = false; this.folds.clear(); this.asking = ""; this.words = false; if (id === "travel") { this.act = nextStage(this.profile()).act; this.spot = nextStage(this.profile()).index; } if (id === "story") this.act = act ?? nextStage(this.profile()).act; if (id === "cook") this.asked = null; if (id === "daily") this.today.open(); this.paint(); play("open"); }
  close() { this.open = null; this.root.innerHTML = ""; this.onClose(); }
  private on(sel: string, run: (e: HTMLElement) => void) { this.root.querySelectorAll<HTMLElement>(sel).forEach(e => (e.onclick = () => run(e))); }
  private changed(ok: boolean, sound: "pick" | "level" | "open" = "pick") { play(ok ? sound : "no"); if (ok) this.onChange(); this.paint(); }
  paint() {
    if (!this.open) return;
    const scroll = this.root.querySelector(".body")?.scrollTop ?? 0, title = { bag: "Bag", skills: "Skills", menu: "Menu", smith: "Smithy", trader: "Trader", travel: "Travel", hero: "Hero tent", cook: "Cook", looks: "Looks", units: "Companions", party: "Play together", hall: "Treasures", tasks: "Notice board", gadgets: "Gadgets", challenge: "Challenge", village: "Village", story: "Story", area: "Map", keys: "Keys", market: "Merchant", oasis: "Oasis", daily: "Daily dungeon", deep: DEEP.name }[this.open], p = this.profile();
    this.foot = ""; const body = this[this.open](), about = this.about(), money = this.open === "smith" && this.mode === "arrows" ? (["gold", "scrap", "herbs"] as const) : MONEY[this.open] ?? [];
    this.root.innerHTML = `<section class="panel ${this.open}" role="dialog" aria-label="${title}"><header><h2>${title} <span lang="ar">${ARABIC[this.open]}</span></h2>${about ? `<button class="ask1" data-help aria-expanded="${this.help}" aria-label="Explain this window">?</button>` : ""}<button class="x" data-close aria-label="Close">${icon("close")}</button></header>${money.length ? `<p class="money">${money.map(k => coins(k, isGood(k) ? p.goods[k] : p[k])).join("")}</p>` : ""}<div class="body">${this.help && about ? `<div class="help">${about}</div>` : ""}${body}</div>${this.foot}</section>`;
    $(".body", this.root).scrollTop = scroll; const tab = this.root.querySelector<HTMLElement>('.tabs:not(.even) [aria-current]'); if (tab) tab.parentElement!.scrollLeft = tab.offsetLeft - 60; this.on("[data-close]", () => this.close()); this.wire();
  }

  /* ---------- pieces ---------- */
  /** What a window explains when "?" is pressed. */
  private about(): string {
    const p = this.profile(), h = heroOf(p), k = heroById(h.id), arm = armOf(h);
    switch (this.open) {
      case "bag": return `<p>The number on an item is its level. ▲ means stronger for the ${k.name}.</p><p>Drag an item out of the bag to drop it on the ground, where friends can pick it up.</p><p>“Select” takes several items at once. The buttons for common, fine and so on leave out what is stronger than what you wear.</p><p>Bars: damage and health are full with the best equipment of your level.</p>`;
      case "looks": return "<p>Every piece you find adds its look here. Looks and colours are free and do not change your power.</p>";
      case "gadgets": return "<p>Hand-made tools that help in a fight. You take one along to a map and choose it in the camp. Using it costs stamina, and it works again after a while. You find them with leaders, with runaway raiders and by beating challenges. Finding one again makes it stronger.</p>";
      case "hall": return `<p>Great finds you opened. Out of ordinary finds, about 1 in ${oddsOf(3)} is epic and 1 in ${oddsOf(4).toLocaleString("en")} is legendary.</p>`;
      case "skills": return `<p>You get one point every level. Skills also grow with practice: the more you use one, the harder it hits and the sooner it is ready.</p><p><b>${k.name}.</b> ${k.passive}.</p><p><b>${arm.name}.</b> ${arm.moves}. ${arm.passive}: ${arm.text(passiveValue(arm, h.worn.weapon?.rarity ?? 0))}.${arm.big ? ` <b>${arm.big.name} <bdi lang="ar">${arm.big.ar}</bdi>:</b> ${arm.big.text}.` : ""}</p><p>The ${k.name} can use: ${WEAPONS.filter(w => w.hero === h.id).map(w => w.name.toLowerCase()).join(", ")}.</p>`;
      case "smith": return this.mode === "merge" ? "<p>Items of the same kind and rarity become one of the next rarity: 3 common, 4 fine, 5 rare or 6 epic ones. The new item keeps the best values of them all. To choose the type of a weapon, open one in your bag and merge from there. Three legendary ones become one with two powers.</p><p>“Merge all” keeps what is stronger than what you wear, and stops at epic.</p>"
        : this.mode === "craft" ? `<p>You get one point every level for craftwork. Fine items have one place for it, rare and epic ones two, legendary ones three. When you take an item off, its points come back.</p>`
        : this.mode === "arrows" ? `<p>The shots of the Archer get a special tip while there are some left, one every ${TIP.every} seconds at most. They are only used when a raider is in the way.</p><p>You take ${ARROWS[0]!.carry} of each kind to a map, and keep what you do not use. While playing, the arrow button changes what is loaded.</p>`
        : `<p>Each step adds ${Math.round(BALANCE.upgradeStep * 100)}% to the main values of an item.</p><p>Equipment wears out on the road, most of all when you are knocked out. Below half its condition it gets weaker.</p>`;
      case "market": return "<p>He travels, and his goods are better than those in the camp. His first price is high: talk to him in Arabic to make it lower. He never asks for more again, and he shows exactly what you get.</p>";
      case "trader": return "<p>You always see exactly what you buy. New goods come after each map you beat for the first time.</p>";
      case "travel": return `<p>You can try every map ${PLAYS} times a day, won or lost; tomorrow you can go again.</p><p>Beat all 30 maps to open the next difficulty, with stronger raiders and better loot.</p>`;
      case "story": return "<p>Scenes in easy Arabic. Each one plays before a new map, and after a leader is beaten. Here you can watch them again.</p><p>On the way there is less English, and more questions about what is said. EN always shows the English of a line. Below you choose how much Arabic you know.</p>";
      case "challenge": return "<p>Choose what makes this map harder. Every star gives better loot, and with enough stars you win a gadget.</p>";
      case "hero": return "<p>Each hero has their own level and equipment. Gold, scrap and the bag are shared.</p>";
      case "cook": return this.words ? `<p>Each right answer pays ${wordPay(p)} scrap. The better you know a word, the harder the question. A word comes back just before you would forget it: after a day, then 3 days, a week, and later still. A mistake brings it back sooner. Words on the road signs are collected here.</p>` : `<p>Every map starts with ${SUPPLY.health.free} health potions and ${SUPPLY.stamina.free} stamina potion for free. The rest comes from here, and what you do not use you keep. Raiders and jars drop herbs.</p>`;
      case "units": { const size = teamSize(p); return `<p>Companions fight at your side. Two equal ones merge into one with a star more, with a stronger passive and ability.</p>${size < 3 ? `<p>One more can walk along after ${size === 1 ? 4 : 12} maps.</p>` : ""}`; }
      case "deep": return `<p>Every floor is harder than the last. Floor 12 has raiders of level 12, for everyone.</p><p>On the stairs you choose one thing to take along. Health and potions only come back a little. When you are knocked out, the way down ends and you keep everything you found.</p><p>Every ${DEEP.part}th floor has a leader. Beat him, here or on the journey, and you can start below him. You have ${PLAYS} tries a day, and each class has its own record.</p>`;
      case "tasks": return "<p>Work for travelers. It counts on every map, also on old ones.</p>";
      case "village": return `<p>${plotById(this.plot).about}</p><p>Free captured travelers to bring more people here.</p>`;
      case "oasis": return `<p>South of the camp lies a dry oasis. Every building teaches three words with each level, and with every level more water and green come back.</p>${GOODS.map(g => `<p><b>${g.name} <bdi lang="ar">${g.ar}</bdi>:</b> ${g.from.toLowerCase()} on every map. Later regions give more.</p>`).join("")}<p>With friends everyone sees their own oasis.</p>`;
      case "party": return this.friends.help();
      case "daily": return this.today.help();
      default: return "";
    }
  }
  /** The windows that belong to what a hero carries. */
  private carried() { return tabs("data-window", [["bag", "Items"], ["looks", "Looks"], ["gadgets", "Gadgets"], ["hall", "Treasures"]], this.open!); }
  /** Somebody who can be talked to, and what it brings now. */
  private talk(who: PersonId) { if (this.inMap()) return ""; const x = personById(who), wants = wantsTalk(this.profile(), who); return `<div class="sk chat ${wants ? "ready" : ""}"><span class="pal">${facing(who, 46)}</span><div><b>${wants ? "Has a question for you" : "Talk Arabic"}</b><p>${wants ? x.brings : "Something new after the next map you beat"}</p></div><button class="${wants ? "main" : ""}" data-talk="${who}">Talk</button></div>`; }
  /** The part at the lower edge: what was tapped, with its buttons always in reach. */
  private sheet(top: string, body: string, actions: string, color = "") { this.foot = `<aside class="sheet card" ${color ? `style="--c:${color}"` : ""}><button class="x" data-unpick aria-label="Close">${icon("close")}</button><div class="info"><div class="ttl">${top}</div>${body}</div>${actions ? `<div class="acts">${actions}</div>` : ""}</aside>`; }
  private folded(id: string) { return !this.folds.has(id); }
  /** A line that opens. */
  private fold(id: string, title: string, inner: string) { const shut = this.folded(id); return `<div class="fold"><button data-fold="${id}" aria-expanded="${!shut}">${title}</button>${shut ? "" : `<div>${inner}</div>`}</div>`; }

  /* ---------- one item ---------- */
  /** old: what the bars compare with; left out, nothing is compared. shown: the bars of another state of the item, for the smith. */
  private card(i: Item, actions: string, compare = true, shown?: Item) {
    const p = this.profile(), h = heroOf(p), now = h.worn[slotOf(i)], b = baseOf(i), wrong = !!b.hero && b.hero !== h.id, ar = arabicOf(i), old = shown ? i : compare && !wrong && now !== i ? now : undefined, gap = shown || !compare || wrong || now === i ? 0 : powerOf(h, i) - powerOf(h), color = rarityColor(i.rarity);
    if (i.sealed) { this.sheet(`<img src="${itemUrl(i)}" alt=""><div><h3>${esc(nameOf(i))}</h3><p>Level ${i.level}</p></div>`, `<p>Answer ${sealOf(i.rarity)} Arabic words in a row to open it. A mistake costs nothing.</p>`, actions, color); return; }
    const own = [i.power, i.power2].filter(x => !!x).map(x => `<li class="own">${icon("star")}<span>${POWERS[x!].unique ? "<b>Only this one:</b> " : ""}${POWERS[x!].info}</span></li>`).join(""), g = b.garb && garbById(b.garb), garbLine = g ? `<li class="own">${icon("star")}<span><b>${g.passive}:</b> ${g.text(garbValue(g, i.rarity))}.</span></li>` : "", moment = b.type ? weaponById(b.type).big : undefined, extra = AFFIXES.filter(a => i.stats[a.id] && a.id !== "health" && a.id !== "armor").map(a => `<li>${a.text(i.stats[a.id]!)}</li>`).join("");
    const w = b.type && weaponById(b.type), e = EDGES[styleOf(i)]!, pieces = setsOf({ ...h.worn, ...(wrong ? {} : { [slotOf(i)]: i }) }).find(x => x.style === styleOf(i))?.pieces ?? 0;
    this.sheet(`<img src="${itemUrl(i)}" alt=""><div><h3>${esc(nameOf(i))}</h3><p><b class="rank">${RARITIES[i.rarity]!.name}</b> · level ${i.level}${gap ? ` · <b class="${gap > 0 ? "up" : "down"}">${gap > 0 ? "+" : "−"}${Math.abs(gap)}&nbsp;power</b>` : ""}</p><p class="word"><bdi lang="ar">${ar.ar}</bdi> ${ar.tr}${canSpeak() ? ` <button class="say" data-say="${ar.ar}" aria-label="Listen">${icon("sound")}</button>` : ""}</p></div>`,
      `${wrong ? `<p class="need">For the ${heroById(b.hero!).name}</p>` : h.level < levelFor(i) ? `<p class="need">Needs level ${levelFor(i)}</p>` : ""}${bars(itemGauges(shown ?? i, h.level, old))}${own || garbLine || moment ? `<ul class="powers">${moment ? `<li class="moment">${icon("star")}<span><b>${moment.name}</b> <bdi lang="ar">${moment.ar}</bdi> ${moment.tr}. ${moment.text}.</span></li>` : ""}${garbLine}${own}</ul>` : ""}${extra ? `<ul class="chips">${extra}</ul>` : ""}
      ${this.fold("item", "More about it", `${i.wear ? `<p>${100 - i.wear}% condition.${100 - i.wear < 100 - BALANCE.wearFree ? " Below half it is weaker: let the smith repair it." : ""}</p>` : ""}${w ? `<p><b>${w.name}.</b> ${w.moves}.</p><p><b>${w.passive}.</b> ${w.text(passiveValue(w, i.rarity))}.</p><p style="--e:${e.color}"><b class="edge">${e.name} <bdi lang="ar">${e.ar}</bdi></b> ${e.info}.</p><p>${w.hard ? `Hard to get, only in ${placesOf(b.type!)}. It grows with you: worn by you it is never below your level.` : `Found in ${placesOf(b.type!)}.`}</p>${w.hard ? "" : earlyOf(b.type!)}` : g ? `<p>${g.hard ? `Hard to get, only in ${placesOfGarb(g)}. It grows with you: worn by you it is never below your level.` : `Found in ${placesOfGarb(g)}.`}</p>${g.hard ? "" : earlyOfGarb(g.id)}` : ""}${this.set(styleOf(i), pieces)}`)}`, actions, color);
  }
  /** A style and what wearing 2, 4 or 6 pieces of it gives. */
  private set(style: number, pieces: number): string { const s = STYLES[style]!; return `<div class="set"><b>${s.name} set: ${pieces} of ${SLOTS.length}</b>${s.set.map((b, n) => `<span class="${pieces >= SET_STEPS[n]! ? "on" : ""}">${SET_STEPS[n]}: ${bonusText(b)}</span>`).join("")}</div>`; }
  /** The wardrobe: how the hero looks, apart from what the equipment does. */
  private looks(): string {
    const p = this.profile(), h = heroOf(p), slot = this.place, item = h.worn[slot], base = lookBase(p, h.id, slot), dye = h.dye[slot] ?? 0, shown = h.look[slot], found = STYLES.filter((_, i) => hasLook(p, h.id, slot, i)).length, color = DYES[dye]!.color;
    const tile = (attrs: string, on: boolean, inner: string, label: string) => `<button class="tile" ${attrs} ${on ? 'aria-current="true"' : ""} aria-label="${label}">${inner}</button>`;
    return `${this.carried()}<div class="wardrobe"><div class="mirror">${heroView(dressed(h), 230, 270, "body", true)}<div class="row">${[["", "Stand"], ["walk", "Walk"], ["attack", "Attack"]].map(([id, t]) => `<button data-act2="${id}" ${this.act2 === id ? 'aria-current="true"' : ""}>${t}</button>`).join("")}</div></div>
      <div><div class="places">${SLOTS.map(s => `<button data-place="${s}" ${s === slot ? 'aria-current="true"' : ""}>${SLOT_NAMES[s]}</button>`).join("")}</div>
      <h3>${SLOT_NAMES[slot]} <small>${found} of ${STYLES.length} looks found</small></h3>
      <div class="tiles">${tile('data-look1="own"', shown === undefined, item ? `<img src="${itemUrl(item)}" alt=""><span>As worn</span>` : "<span>As worn: nothing</span>", "As worn")}${canHide(slot) ? tile('data-look1="-1"', shown === -1, "<span>Hidden</span>", "Hidden") : ""}${STYLES.map((s, i) => (hasLook(p, h.id, slot, i) ? tile(`data-look1="${i}"`, shown === i, `<img src="${iconUrl(base, { style: i, rarity: item?.rarity ?? 1, dye: color })}" alt=""><span>${s.name}</span>`, s.name) : `<button class="tile" disabled><img class="dark" src="${iconUrl(base, { style: i, rarity: 0, dye: null })}" alt=""><span>Not found</span></button>`)).join("")}</div>
      <h3>Colour <small>${DYES[dye]!.name}</small></h3><div class="dyes">${DYES.map((d, i) => `<button data-dye="${i}" ${i === dye ? 'aria-current="true"' : ""} aria-label="${d.name}" title="${d.name}"><i style="background:${d.color ?? "conic-gradient(#d5dfe4,#c9523a,#e0a044,#4d86bb,#d5dfe4)"}"></i></button>`).join("")}</div>
      <div class="row"><button data-dyeall>This colour on everything</button><button data-plain>Back to normal</button></div></div></div>`;
  }
  private better(i: Item) { return gainOf(this.profile(), i) > 0; }

  private bag(): string {
    const p = this.profile(), h = heroOf(p), i = this.chosen, worn = !!i && h.worn[slotOf(i)] === i, full = p.bag.length >= p.bagSize, worse = repairAllCost(p);
    const at = (x: Slot) => cell(h.worn[x], `data-worn="${x}" ${h.worn[x] && h.worn[x] === i ? 'aria-current="true"' : ""}`, false, `<img class="dark" src="${iconUrl(lookBase(p, h.id, x), { style: 1, rarity: 0, dye: null })}" alt="${SLOT_NAMES[x]}: empty">`);
    const picked = this.picked; if (picked) this.several(picked);
    else if (i) this.card(i, worn ? "<button data-take>Take off</button>" : (i.sealed ? `<button class="main" data-unseal>Open it: ${sealOf(i.rarity)} words</button>` : `${fits(i, h.id) ? `<button class="main" data-wear ${canWear(p, i) ? "" : "disabled"}>Wear</button>` : ""}${canMerge(i) && mergeWith(p, i).length >= mergeNeed(i) ? `<button data-merge1 ${p.gold < mergeCost(i) ? "disabled" : ""}>Merge ${mergeNeed(i)} ${price({ gold: mergeCost(i) })}</button>` : ""}`) + `<button data-scrap>Scrap ${coins("scrap", `+${scrapFor(i)}`)}</button><button data-drop aria-label="Drop it on the ground">${icon("drop")}</button>`, !worn);
    // the finds come first: the hero is a strip above them, and on a phone its strengths open with the number of its power
    const shut = this.folded("hero");
    return `${this.carried()}<div class="kit ${picked ? "away" : ""}"><div class="doll"><div class="stand">${heroView(dressed(h), 170, 230)}</div><div class="slots">${BODY.map(at).join("")}<button class="might" data-fold="hero" aria-expanded="${!shut}" aria-label="${powerOf(h)} power. Strengths and sets"><b${powerOf(h) > 99999 ? ' class="long"' : ""}>${powerOf(h).toLocaleString("en")}</b><small>${T("power")}</small></button></div></div>
      <div class="mine ${shut ? "shut" : ""}">${bars(heroGauges(h, teamBonus(p)))}${setsOf(h.worn).filter(x => x.pieces > 1).map(x => this.fold(`set${x.style}`, `${STYLES[x.style]!.name} set ${pips(x.steps, SET_STEPS.length, T("bonus") + " ")}`, this.set(x.style, x.pieces))).join("")}</div></div>
      <div class="found">${this.said()}<div class="row head"><h3 class="${full ? "full" : ""}">Items ${p.bag.length}/${p.bagSize}</h3>${picked ? "<button data-select>Done</button>" : `${p.bag.some(x => this.better(x) && canWear(p, x)) ? '<button class="main" data-best>Wear best</button>' : ""}${p.bag.length ? "<button data-select>Select</button>" : ""}<button data-fold="tidy" aria-expanded="${!this.folded("tidy")}">Tidy up</button>`}</div>
      ${full ? '<p class="note bad">Bag full: new finds become scrap, but Epic and Legendary ones are kept.</p>' : ""}${picked || this.folded("tidy") ? "" : `<div class="tidy"><button data-mergeall>Merge all</button><button data-junk="1">Scrap common and fine</button>${worse ? this.repair() : ""}${this.bagMore()}${this.inMap() || !storeSize(p) ? "" : `<button data-store>Store ${p.store.length}/${storeSize(p)}</button>`}<label class="auto">Scrap new finds at once <select id="auto"><option value="-1">None</option><option value="0">Common</option><option value="1">Common and fine</option><option value="2">Up to rare</option></select></label></div>`}
      <div class="grid">${[...p.bag].sort((a, b) => b.rarity - a.rarity || b.level - a.level).map(x => cell(x, `data-uid="${x.uid}" ${picked ? `aria-pressed="${picked.has(x)}"` : x === i ? 'aria-current="true"' : ""}`, this.better(x), "", h.id, h.level)).join("") || '<p class="hint">Your bag is empty. Raiders, chests and captains drop equipment.</p>'}</div></div>`;
  }
  /** What can be done with all selected items at once. */
  private several(picked: Set<Item>) {
    const p = this.profile(); for (const x of picked) if (!p.bag.includes(x)) picked.delete(x);
    const items = [...picked], n = items.length, first = items[0], dear = items.filter(x => isPrecious(p, x)).length, shelf = storeSize(p) && !this.inMap(), room = storeRoom(p);
    const kinds = RARITIES.map((r, at) => { const all = ofRarity(p, at as Rarity); return all.length ? `<button data-allof="${at}" aria-pressed="${all.every(x => picked.has(x))}" style="--c:${rarityColor(at as Rarity)}">${r.name} <b>${all.length}</b></button>` : ""; }).join("");
    this.sheet(`<div><h3 role="status">${n ? `${n} selected` : "Tap the items you want"}</h3></div>`, `${kinds ? `<div class="quick">${kinds}</div>` : ""}${dear ? `<p class="need">${dear} of them: epic, legendary or stronger than what you wear</p>` : ""}${n && shelf && n > room ? `<p class="need">Free places in the store: ${room}</p>` : ""}`,
      n ? `<button class="${this.sure ? "danger" : "main"}" data-scrapall>${this.sure ? "Tap again to scrap" : "Scrap"} ${coins("scrap", `+${items.reduce((sum, x) => sum + scrapFor(x), 0)}`)}</button>${goTogether(items) ? `<button data-mergeall1 ${p.gold < mergeCost(first!) ? "disabled" : ""}>Merge ${n} ${price({ gold: mergeCost(first!) })}</button>` : ""}${shelf ? `<button data-storeall ${n > room ? "disabled" : ""}>Store</button>` : ""}<button data-dropall aria-label="Drop them on the ground">${icon("drop")}</button>` : "");
  }
  private said() { return this.note ? `<p class="note">${this.note}</p>` : ""; }
  private skills(): string {
    const h = heroOf(this.profile()), k = heroById(h.id), free = pointsFree(h), power = (s: (typeof k.skills)[number]) => s.mult * skillPower(h, s.id), most = Math.max(...k.skills.map(power)), long = Math.max(...k.skills.map(s => s.cooldown)), dear = Math.max(...k.skills.map(s => s.cost));
    return `<div class="purse"><b>${free}</b><span>${T(free === 1 ? "point" : "points")} to spend</span>${pointsSpent(h) ? "<button data-reset>Take all back</button>" : ""}</div><div class="list">${k.skills.map(s => {
      const r = h.ranks[s.id] ?? 0, locked = h.level < s.unlock, used = h.practice[s.id] ?? 0, n = practiceOf(h, s.id), from = n ? BALANCE.practice[n - 1]! : 0, to = BALANCE.practice[n], wait = Math.round(skillWait(h, s) * 10) / 10, open = !this.folded(s.id);
      return `<div class="sk skill1 ${locked ? "locked" : ""}"><button class="open" data-fold="${s.id}" aria-expanded="${open}"><span class="ic">${emblem(s.id)}</span><span><b>${s.name}</b>${locked ? `<small>Opens at level ${s.unlock}</small>` : pips(r, RANK_MAX, T("rank") + " ")}</span></button>${locked ? "" : `<button class="plus ${free && r < RANK_MAX ? "main" : ""}" data-skill="${s.id}" ${!free || r >= RANK_MAX ? "disabled" : ""} aria-label="Raise ${s.name}">+</button>`}
        ${open ? `<div class="deep">${s.ar ? `<p><bdi lang="ar">${s.ar}</bdi></p>` : ""}<p>${s.info}.</p>${bars([...(s.mult ? [{ name: "Damage", text: `${Math.round(power(s) * 100)}%`, part: power(s) / most }] : []), { name: "Stamina", text: String(s.cost), part: s.cost / dear }, { name: "Wait", text: `${wait} s`, part: wait / long }, { name: "Practice", text: to ? `${used}/${to}` : "Mastered", part: to ? (used - from) / (to - from) : 1 }])}</div>` : ""}</div>`; }).join("")}</div>
      <h3>Talents</h3><div class="talents">${TALENTS.map(t => { const r = h.talents[t.id] ?? 0; return `<div class="sk"><span class="ic">${emblem(t.id)}</span><div><b>${t.name}</b><p>${t.info(Math.max(1, r))}</p>${pips(r, RANK_MAX, T("rank") + " ")}</div><button class="plus" data-talent="${t.id}" ${!free || r >= RANK_MAX ? "disabled" : ""} aria-label="Raise ${t.name}">+</button></div>`; }).join("")}</div>`;
  }
  private smith(): string {
    const p = this.profile(), h = heroOf(p), i = this.chosen, c = i ? upgradeCost(i) : null, worn = SLOTS.flatMap(s => (h.worn[s] ? [h.worn[s]!] : [])), free = craftFree(h);
    const head = tabs("data-mode", [["", "Improve"], ["craft", `Craftwork${free ? ` <em>${free}</em>` : ""}`], ["merge", "Merge"], ...(usesArrows(h.id) ? [["arrows", "Arrows"] as const] : [])], this.mode);
    if (this.mode === "merge") return head + this.mergeList(); if (this.mode === "craft") return head + this.crafts(); if (this.mode === "arrows") return head + this.arrows();
    if (i && c) { const top = i.up >= BALANCE.upgradeMax; this.card(i, top ? "<p>Fully improved</p>" : `<button class="main" data-up ${p.gold < c.gold || p.scrap < c.scrap ? "disabled" : ""}>Improve to +${i.up + 1} ${price(c)}</button>`, false, top ? undefined : { ...i, up: i.up + 1 }); }
    return `${this.talk("smith")}${head}${this.said()}<div class="grid big">${worn.map(x => cell(x, `data-uid="${x.uid}" ${x === i ? 'aria-current="true"' : ""}`)).join("") || '<p class="hint">You are not wearing anything yet.</p>'}</div>${worn.length && !i ? '<p class="hint">Tap an item to improve it.</p>' : ""}${repairAllCost(p) ? `<div class="row">${this.repair()}</div>` : ""}`;
  }
  /** Special arrows: making them, and which kind is loaded. */
  private arrows(): string {
    const p = this.profile(), level = heroOf(p).level, now = p.nock && knowsArrow(p, p.nock) ? p.nock : "";
    return `<div class="list">${ARROWS.map(a => { const known = knowsArrow(p, a.id); return `<div class="sk ${known ? "" : "locked"}"><span class="ic">${emblem(`arrow${a.id}`)}<em>${p.arrows[a.id]}</em></span><div><b>${a.name}</b> <bdi lang="ar">${a.ar}</bdi><p>${a.info}</p></div>${known ? `<button data-arrow="${a.id}" aria-label="Make ${BUNDLE} ${a.name}" ${canMake(p, a.id) ? "" : "disabled"}>+${BUNDLE} ${price({ gold: arrowGold(a, level), scrap: a.scrap, herbs: a.herbs })}</button>` : `<b class="need">Level ${a.level}</b>`}</div>`; }).join("")}</div>
      <h3>Loaded</h3>${tabs("data-nock", [["", "Plain"], ...ARROWS.filter(a => knowsArrow(p, a.id)).map(a => [a.id, `${a.name.split(" ")[0]} ${p.arrows[a.id]}`] as const)], now)}`;
  }
  /** Craftwork: each place on a worn item offers two choices. */
  private crafts(): string {
    const h = heroOf(this.profile()), free = craftFree(h), can = SLOTS.flatMap(s => (h.worn[s] ? [h.worn[s]!] : [])).filter(i => choicesOf(i).length);
    return `<div class="purse"><b>${free}</b><span>${T(free === 1 ? "point" : "points")} to spend</span></div><div class="list">${can.map(i => `<div class="sk crafty">${cell(i, `data-uid="${i.uid}" disabled`)}<div><b>${esc(nameOf(i))}</b>${choicesOf(i).map((pair, n) => { const now = craftAt(i, n); return `<div class="craft">${pair.map((id, c) => { const k = CRAFT[id], on = now?.choice === c, lv = on ? now!.level : 0, next = lv + 1, back = now && !on ? (now.level * (now.level + 1)) / 2 : 0; return `<button data-craft="${i.uid},${n},${c}" aria-pressed="${on}" ${lv >= CRAFT_LEVELS || free + back < next ? "disabled" : ""}><b>${k.name}</b><span>${k.info(Math.round(k.step * Math.max(1, lv) * 10) / 10)}</span><span class="deal">${pips(lv, CRAFT_LEVELS, T("level") + " ")}${lv < CRAFT_LEVELS ? `<small>${next} ${next === 1 ? "point" : "points"}</small>` : ""}</span></button>`; }).join("")}</div>`; }).join("")}</div></div>`).join("") || '<p class="hint">Common items have no place for craftwork. Wear something fine or better.</p>'}</div>`;
  }
  /** The tools a hero found, and which one comes along. On the road only an empty place can be filled. */
  private gadgets(): string {
    const p = this.profile(), h = heroOf(p), now = h.tools[0], fixed = this.inMap() && !!now, g = GADGETS.find(x => x.id === this.who);
    if (g) { const lv = gadgetLevel(p, g.id), step = GADGET_STEPS[lv], on = h.tools.includes(g.id); this.sheet(`<span class="ic box">${emblem(g.id)}</span><div><h3>${g.name}</h3><p class="word"><bdi lang="ar">${g.ar}</bdi> ${g.tr}</p>${lv ? pips(lv, GADGET_STEPS.length, T("level") + " ") : ""}</div>`, `<p>${g.info(gadgetPower(Math.max(1, lv)))}.</p><p>Takes ${g.cost} stamina and works again after ${g.wait} seconds.${lv && step ? ` Find ${step - (p.gadgets[g.id] ?? 0)} more for level ${lv + 1}.` : ""}</p>`, lv ? `<button class="${on ? "" : "main"}" data-tool="${g.id}" ${fixed ? "disabled" : ""}>${fixed ? (on ? "With you on this map" : "Change it in the camp") : on ? "Put away" : "Take along"}</button>` : "<p>Not found yet</p>"); }
    return `${this.carried()}<div class="purse">${now ? `<b>${GADGET[now].name}</b><span>comes along</span>` : "<span>Choose one for the next map</span>"}</div><div class="picks">${GADGETS.map(x => { const lv = gadgetLevel(p, x.id); return `<button class="pick ${lv ? "" : "none"} ${h.tools.includes(x.id) ? "on" : ""}" data-who="${x.id}" ${x === g ? 'aria-current="true"' : ""}><span class="ic box">${emblem(x.id)}</span><b>${x.name}</b>${lv ? pips(lv, GADGET_STEPS.length, T("level") + " ") : "<small>Not found</small>"}</button>`; }).join("")}</div>`;
  }
  /** Extra difficulties for a map that was beaten before. */
  private challenge(): string {
    const p = this.profile(), s = STAGES[this.dare]!, n = starsOf(this.twists), most = starsOf(TWISTS.map(t => t.id)), best = p.stars[s.id] ?? 0, left = playsLeft(p, s.id, dayNow()), step = STAR_STEPS.find(x => x > best);
    return `<h3 class="first">${s.name} <bdi lang="ar">${s.ar}</bdi></h3><div class="list">${TWISTS.map(t => `<button class="twist" data-twist="${t.id}" aria-pressed="${this.twists.has(t.id)}"><i>${this.twists.has(t.id) ? "✓" : ""}</i><b>${t.name}<bdi lang="ar">${t.ar}</bdi></b><span>${t.info}</span><em aria-label="${t.stars} ${T(t.stars === 1 ? "star" : "stars")}">${"★".repeat(t.stars)}</em></button>`).join("")}</div>
      ${this.strength(s, n)}<h3>Your reward: ${n} ★</h3>${bars([["Rare finds", n * STAR.fortune], ["Gold", Math.round(n * STAR.gold * 100)], ["XP", Math.round(n * STAR.xp * 100)]].map(([name, v]) => ({ name: String(name), text: `+${v}%`, part: n / most })))}${this.early(s.level, n)}<p class="small gapped">${step ? `Win with ${step} ★ for a gadget.` : "You took every gadget of this map."} Your best: ${best} ★</p><div class="row wide"><button data-totravel>Back</button><button class="main" data-dare ${n && left ? "" : "disabled"}>${left ? `Go with ${n} ★` : "No tries left today"}</button></div>`;
  }
  /** How strong the raiders are with so many stars, and whom that is meant for. */
  private strength(s: (typeof STAGES)[number], stars: number): string {
    const p = this.profile(), up = levelsUp(p.tier, stars), first = EARLY.stars.find((_, i) => levelsUp(p.tier, EARLY.stars[i]!) > 0), level = heroOf(p).level, need = levelForStars(s, p.tier, stars), rooms = stars >= EARLY.stars[0];
    return up ? `<p class="${level < need ? "need" : "note"} gapped">Much harder: raiders of level ${s.level + BALANCE.tierLevels[p.tier]! + up}, for heroes of level ${need} or more. Yours is level ${level}. The map has more rooms, too.</p>` : first ? `<p class="small gapped">From ${first} ★ on the raiders are much stronger and the map has more rooms.</p>` : rooms ? '<p class="small gapped">The map has more rooms.</p>' : "";
  }
  /** Three alike become one of the next rarity. */
  private mergeList(): string {
    const p = this.profile(), groups = mergeGroups(p), i = this.chosen; if (i) this.card(i, p.bag.includes(i) && fits(i, heroOf(p).id) ? `<button class="main" data-wear ${canWear(p, i) ? "" : "disabled"}>Wear</button>` : "");
    return `${this.said()}<div class="list">${groups.map((g, n) => { const x = g[0]!, ready = g.length >= mergeNeed(x), next = Math.min(4, x.rarity + 1), b = baseOf(x); return `<div class="sk fuse"><span class="trio">${g.slice(0, 3).map(o => `<i style="--c:${rarityColor(o.rarity)}"><img src="${itemUrl(o)}" alt=""><b class="lv">${o.level}</b></i>`).join("")}</span><div><b>${b.garb ? `${SHORT[b.hero!]} ${SLOT_NAMES[b.slot].toLowerCase()}` : b.hero ? `${SHORT[b.hero]} weapon` : SLOT_NAMES[b.slot]}</b><p>${g.length}/${mergeNeed(x)} → ${x.rarity === 4 ? "two powers" : RARITIES[next]!.name}</p></div>${ready ? `<button class="main" data-fuse="${n}" aria-label="Merge" ${p.gold >= mergeCost(x) ? "" : "disabled"}>${price({ gold: mergeCost(x) })}</button>` : ""}</div>`; }).join("") || '<p class="hint">Your bag is empty. Bring items back from a map.</p>'}</div>${groups.some(g => g.length >= mergeNeed(g[0]!) && g[0]!.rarity < 3) ? '<div class="row wide"><button class="main" data-mergeall>Merge all</button></div>' : ""}`;
  }
  /** Companions: who walks along, hiring, and merging two into one with a star more. */
  private units(): string {
    const p = this.profile(), size = teamSize(p), team = p.team.slice(0, size), counts = Array.from({ length: STARS }, (_, s) => s + 1), stars = (n: number) => `<i class="stars">${"★".repeat(n)}<u>${"★".repeat(STARS - n)}</u></i>`, joins = (id: string) => counts.some(s => canMergeUnit(p, id, s)), u = unitById(this.who);
    if (u) {
      const star = starOf(p, u.id), show = Math.max(1, star), open = canHire(p, u.id), on = team.includes(u.id), k = starStrength(show), bar = (name: string, f: (x: UnitKind) => number, grow = 1, most = 1) => ({ name, text: "", part: (f(u) * grow) / (Math.max(...UNITS.map(f)) * most) }), full = starStrength(STARS);
      this.sheet(`${pictureOf(u.art, 84)}<div><h3>${u.name}</h3><p class="word"><bdi lang="ar">${u.ar}</bdi> ${u.tr}</p>${stars(star)}</div>`, `<p>${u.role}. ${u.about}</p>${bars([bar("Health", x => x.health, k, full), bar("Strength", x => x.hit / x.pace, k, full), bar("Speed", x => x.speed), bar("Range", x => x.range)])}
        <ul class="powers"><li>${icon("star")}<span>${passiveText(u, show)}</span></li><li class="own ${star >= 2 ? "" : "shut"}">${icon("bolt")}<span><b>${u.abilityName}${star >= 2 ? "" : ` ${T("(from 2 ★)")}`}.</b> ${u.abilityInfo}</span></li></ul>${star ? `<ul class="chips">${counts.filter(s => countOf(p, u.id, s)).map(s => `<li>${s} ★ × ${countOf(p, u.id, s)}</li>`).join("")}${star < STARS ? `<li>Next star: ${STAR_TEXT[star]}</li>` : ""}</ul>` : ""}`,
        `${star ? `<button class="${on ? "" : "main"}" data-team="${u.id}">${on ? "Leave at camp" : "Take along"}</button>` : ""}${counts.filter(s => canMergeUnit(p, u.id, s)).map(s => `<button data-mergeu="${u.id}" data-star="${s}">Merge into ${s + 1} ★</button>`).join("")}<button data-hire="${u.id}" ${open && p.gold >= hireCost(u.id) ? "" : "disabled"}>${open ? `Hire ${price({ gold: hireCost(u.id) })}` : `Hire after ${ACTS[u.region - 1]!.name}`}</button>`);
    }
    return `${this.said()}<div class="purse"><b>${team.length}/${size}</b><span>walk along with you</span>${UNITS.some(x => joins(x.id)) ? '<button class="main" data-allunits>Merge all</button>' : ""}</div>
      <div class="picks">${UNITS.map(x => { const star = starOf(p, x.id); return `<button class="pick ${star ? "" : "none"} ${team.includes(x.id) ? "on" : ""}" data-who="${x.id}" ${x === u ? 'aria-current="true"' : ""}>${joins(x.id) ? `<em aria-label="${T("can merge")}">2</em>` : ""}${pictureOf(x.art, 72)}<b>${x.name}</b>${star ? stars(star) : `<small>${canHire(p, x.id) ? "For hire" : "Later"}</small>`}</button>`; }).join("")}</div>`;
  }
  /** The people who came to live in the camp, and what they do. */
  private village(): string {
    const p = this.profile(), id = this.plot, x = plotById(id), n = plotLevel(p, id), cost = plotCost(p, id), v = p.village, here = lives(p, id), full = n >= plotMost(p), next = STAGES.filter(s => s.goal === "rescue" && !p.cleared[s.id]);
    const head = `${this.homes()}${tabs("data-plot", PLOTS.map(q => [q.id, `${q.name}${waits(p, q.id) || wantsTalk(p, q.id) ? ` <em class="dot" aria-label="${T("something to do")}"></em>` : ""}`] as const), id)}<div class="who1"><h3>${here ? x.who : x.name} <bdi lang="ar">${here ? x.whoAr : x.ar}</bdi></h3>${here ? pips(n, PLOT_LEVELS, T("level") + " ") : ""}</div>`;
    if (!here) return `${head}<p>Nobody lives here yet. Free the travelers of ${listed(next.slice(0, x.from - rescues(p)).map(s => `<b>${s.name}</b>`))}, and a ${x.who.toLowerCase()} comes.</p>`;
    const raise = !cost ? '<p class="note">This place is finished.</p>' : `<div class="sk"><div><b>${n ? `Next: level ${n + 1}` : `Build the ${x.name.toLowerCase()}`}</b><p>${x.gives(n + 1)}</p>${full && next[0] ? `<p class="need">First free the travelers of ${next[0].name}</p>` : ""}</div><button class="${canBuild(p, id) ? "main" : ""}" data-build="${id}" ${canBuild(p, id) ? "" : "disabled"}>${price(cost)}</button></div>`;
    const work = !n ? "" : id === "farm" ? `<div class="sk ${v.field ? "ready" : ""}"><span class="ic" style="background:#5f9b3a">${icon("herb")}</span><div>${bars([{ name: "Ripe", text: `${v.field}/${VILLAGE.herbs[n - 1]! * VILLAGE.fieldWaits}`, part: v.field / (VILLAGE.herbs[n - 1]! * VILLAGE.fieldWaits) }])}${v.food ? `<p>${v.food} ${v.food === 1 ? "meal is" : "meals are"} ready</p>` : ""}</div><button class="main" data-harvest ${v.field || v.food ? "" : "disabled"}>Harvest</button></div>`
      : id === "school" ? `<div class="sk ${v.lessons ? "ready" : ""}"><span class="ic" style="background:#2c7f9a">${icon("star")}</span><div><b>${v.lessons ? `${v.lessons} ${T(v.lessons === 1 ? "lesson" : "lessons")} ready` : "Next lesson after a map you beat"}</b><p class="small">${VILLAGE.words} words, ${lessonPay(p).toLocaleString("en")} XP</p></div><button class="main" data-lesson ${v.lessons ? "" : "disabled"}>Start</button></div>`
      : id === "wood" ? this.shelves() : this.missions();
    return `${head}${this.talk(id)}${n ? `<p class="lead">${x.gives(n)}</p>` : ""}${this.said()}${work}<div class="grow">${raise}</div>`;
  }
  private homes() { return tabs("data-window", [["village", "Village"], ["oasis", `Oasis${anyToRaise(this.profile()) ? ` <em class="dot" aria-label="${T("something to build")}"></em>` : ""}`]], this.open!); }
  /** One building of the oasis. */ toOasis(id: BuildId) { this.show("oasis"); this.who = id; this.paint(); }
  /** The player wants to build the next level. */ onRaise: (id: BuildId) => void = () => {};
  private oasis(): string {
    const p = this.profile(), size = oasisSize(p), b = BUILDINGS.find(b => b.id === this.who), beaten = mapsBeaten(p), after = (id: BuildId) => mapsFor(id, builtLevel(p, id) + 1);
    if (b) {
      const n = builtLevel(p, b.id), cost = raiseCost(p, b.id), rate = swapRate(p), words = cost ? wordsFor(b.id, n + 1) : b.words.flat().map(ar => wordOf(ar)!), lack = cost && mayRaise(p, b.id) ? GOODS.filter(g => p.goods[g.id] < cost[g.id]) : [];
      this.sheet(`<img src="${buildingUrl(b.id, n || 1)}" alt=""><div><h3>${b.name}</h3><p class="word"><bdi lang="ar">${b.ar}</bdi> ${b.tr}${canSpeak() ? ` <button class="say" data-say="${b.ar}" aria-label="Listen">${icon("sound")}</button>` : ""}</p>${pips(n, BUILD_LEVELS, T("level") + " ")}</div>`,
        `${n ? `<p>${b.gives(n)}.</p>` : `<p>${b.about}</p>`}${cost ? `<p><b>${n ? `Level ${n + 1}` : "Built"}:</b> ${b.gives(n + 1)}.</p>` : ""}<p class="learns"><b>${cost ? "You learn" : "Your words"}:</b> ${words.map(w => `<span><bdi lang="ar">${w.ar}</bdi>${cost ? "" : ` ${esc(w.en)}`}</span>`).join("")}</p>
        ${cost && !mayRaise(p, b.id) ? `<p class="need">After ${after(b.id)} different maps. You have beaten ${beaten}.</p>` : ""}${lack.map(g => `<p class="need">${cost![g.id] - p.goods[g.id]} more ${g.name.toLowerCase()}: ${g.from.toLowerCase()}</p>`).join("")}
        ${b.id === "shop" && rate ? `<div class="swaps">${GOODS.flatMap(f => GOODS.filter(t => t !== f).map(t => `<button data-swap="${f.id},${t.id}" aria-label="Give ${rate} ${f.name.toLowerCase()} for 1 ${t.name.toLowerCase()}" ${canSwap(p, f.id, t.id) ? "" : "disabled"}>${coins(f.id, rate)}<i>→</i>${coins(t.id, 1)}</button>`)).join("")}</div>` : ""}`,
        cost ? `<button class="main" data-raise="${b.id}" ${canRaise(p, b.id) ? "" : "disabled"}>${n ? "Improve" : "Build"} <bdi lang="ar">${n ? "حَسِّنْ" : "اِبْنِ"}</bdi> ${price(cost)}</button>` : "");
    }
    return `${this.homes()}${bars([{ name: "Green again", text: `${size}/${OASIS_FULL}`, part: size / OASIS_FULL }])}${size || b ? "" : '<p class="lead">Bring wood, seeds and water from the maps. Each building fills the pool a little more.</p>'}
      <div class="picks oases">${BUILDINGS.map(x => { const n = builtLevel(p, x.id), may = mayRaise(p, x.id); return `<button class="pick ${n || may ? "" : "none"}" data-who="${x.id}" ${x === b ? 'aria-current="true"' : ""}>${canRaise(p, x.id) ? `<em aria-label="${T("can be built")}">!</em>` : ""}<img src="${buildingUrl(x.id, n || 1)}" alt="" class="${n ? "" : "plan"}"><b>${x.name}</b>${n || may ? pips(n, BUILD_LEVELS, T("level") + " ") : `<small>After ${after(x.id)} maps</small>`}</button>`; }).join("")}</div>`;
  }
  /** What the store keeps, next to the bag. A tap brings an item to the other side. */
  private shelves(): string {
    const p = this.profile(), h = heroOf(p), sort = (l: Item[]) => [...l].sort((a, b) => b.rarity - a.rarity || b.level - a.level), cells = (l: Item[], to: string) => sort(l).map(i => cell(i, `data-${to}="${i.uid}"`, false, "", h.id, h.level)).join("");
    return `<p class="small">Tap an item to bring it to the other side. In the store it never becomes scrap.</p><h3>In the store ${p.store.length}/${storeSize(p)}</h3><div class="grid">${cells(p.store, "out") || '<p class="hint">The shelves are empty.</p>'}</div><h3>In your bag ${p.bag.length}/${p.bagSize}</h3><div class="grid">${cells(p.bag, "in") || '<p class="hint">Your bag is empty.</p>'}</div>`;
  }
  private missions(): string {
    const p = this.profile(), v = p.village, g = this.going, what = (star: number, k: TripKind) => k === "find" ? `an item, at least ${star >= 3 ? T("rare") : T("fine")}` : `${tripBrings(p, star, k)} ${k}`, free = tripSlots(p) - v.trips.length;
    const home = UNITS.flatMap(u => Array.from({ length: STARS }, (_, s) => STARS - s).filter(s => canSend(p, u.id, s)).map(star => ({ u, star })));
    return `<div class="list">${v.trips.map((t, i) => { const u = unitById(t.unit)!, k = TRIPS[t.kind]; return `<div class="sk ${t.left ? "" : "ready"}"><span class="pal">${faceOf(u.art, 46)}</span><div><b>${u.name} ${"★".repeat(t.star)}: ${k.name.toLowerCase()} <bdi lang="ar">${k.ar}</bdi></b><p class="small">${t.left ? `Back after ${t.left} more ${t.left === 1 ? "map" : "maps"} you beat, with ${what(t.star, t.kind)}` : t.kind === "find" && p.bag.length >= p.bagSize ? "Back with a find, but your bag is full" : `Back with ${what(t.star, t.kind)}`}</p></div><button class="main" data-greet="${i}" ${t.left ? "disabled" : ""}>Welcome</button></div>`; }).join("")}</div>
      ${!free ? '<p class="hint">All missions are taken.</p>' : g ? `<h3>${unitById(g.unit)!.name} ${"★".repeat(g.star)} goes to</h3><div class="list">${(Object.keys(TRIPS) as TripKind[]).map(k => `<div class="sk"><div><b>${TRIPS[k].name} <bdi lang="ar">${TRIPS[k].ar}</bdi></b><p class="small">Back after ${TRIPS[k].maps} maps you beat, with ${what(g.star, k)}</p></div><button class="main" data-send="${k}">Send</button></div>`).join("")}</div><div class="row"><button data-going="">Someone else</button></div>`
      : `<h3>Who goes?</h3><p class="small">Companions that walk along with you stay with you. More stars bring more.</p><div class="pals">${home.map(({ u, star }) => `<button data-going="${u.id},${star}">${faceOf(u.art, 52)}<b>${u.name}</b><span class="starline">${"★".repeat(star)}</span></button>`).join("") || '<p class="hint">Nobody is at home. Free travelers, defeat captains or hire a companion.</p>'}</div>`}`;
  }
  /** The goods of the merchant on this map. */
  market1: Market | null = null; /** The player wants to talk about the price. */ onBargain: (d: Deal) => void = () => {};
  private market(): string {
    const p = this.profile(), m = this.market1; if (!m) return ""; const left = m.deals.filter(d => !d.sold), d = left.find(d => d.item === this.chosen), full = p.bag.length >= p.bagSize;
    if (d) this.card(d.item, `<button class="main" data-bargain><span>${d.agreed ? "Pay" : "Bargain"} <bdi lang="ar">${d.agreed ? "اِدْفَعْ" : "سَاوِمْ"}</bdi></span></button>${full ? '<p class="need">Your bag is full</p>' : ""}`);
    return `<div class="goods">${left.map(d => `<div>${cell(d.item, `data-uid="${d.item.uid}" ${d.item === this.chosen ? 'aria-current="true"' : ""}`, this.better(d.item))}<span class="sacks">${d.ask} ${T(d.ask === 1 ? "sack" : "sacks")}</span>${price({ gold: costOf(m, d) })}</div>`).join("") || '<p class="hint">Everything is sold. Goodbye! <bdi lang="ar">مَعَ السَّلَامَة</bdi></p>'}</div>${d || !left.length ? "" : `<p class="hint">One sack is ${m.sack.toLocaleString("en")} gold. Tap something, then bargain in Arabic.</p>`}`;
  }
  private trader(): string {
    const p = this.profile(), h = heroOf(p), beaten = Object.values(p.cleared).reduce((a, b) => a + b, 0), level = Math.max(1, Math.min(h.level, nextStage(p).level + BALANCE.tierLevels[p.tier]!)), key = `${h.id}-${beaten}`;
    // new goods after every newly beaten map; the player sees exactly what is for sale
    if (this.stockOf !== key) { this.stockOf = key; const rng = seeded(beaten * 97 + h.id.length * 13 + 5); this.stock = Array.from({ length: 6 }, (_, n) => makeItem(level, h.id, rng, { bare: true, least: (n === 0 ? 2 : n < 4 ? 1 : 0) as Rarity, slot: n === 0 ? "armor" : undefined })); }
    const i = this.chosen; if (i) this.card(i, `<button class="main" data-buy ${p.gold < priceOf(i) || p.bag.length >= p.bagSize ? "disabled" : ""}>${p.bag.length >= p.bagSize ? "Your bag is full" : `Buy ${price({ gold: priceOf(i) })}`}</button>`);
    return `${this.talk("trader")}<div class="goods">${this.stock.map(x => `<div>${cell(x, `data-uid="${x.uid}" ${x === i ? 'aria-current="true"' : ""}`, this.better(x))}${price({ gold: priceOf(x) })}</div>`).join("") || '<p class="hint">Sold out. New goods come after the next new map.</p>'}</div>${i || !this.stock.length ? "" : '<p class="hint">Tap something to look at it.</p>'}`;
  }
  /** The weapons and class armors that can be found on this map: those for this hero with their names, those of the others as pictures. sure: the goal was not reached yet, so some drop for certain. */
  private weapons(level: number, sure: boolean): string {
    const me = heroOf(this.profile()).id, pic = armPic;
    const row = (all: WeaponType[], rare: boolean) => { if (!all.length) return ""; const mine = all.filter(w => w.hero === me); return `<p class="small arms ${rare ? "rare" : ""}">${mine.map(w => `${pic(w)}<span>${rare ? T("Rare: ") : ""}<b>${w.name}</b></span>`).join("") || "<span>Rare, for others</span>"}<span class="rest">${all.filter(w => w.hero !== me).map(pic).join("")}</span></p>`; };
    const garbs = garbsOn(level).filter(g => !g.hard), mineG = garbs.filter(g => g.hero === me), garbRow = garbs.length ? `<p class="small arms rare">${mineG.map(g => `${garbPic(g)}<span>${T("Rare: ")}<b>${g.name}</b></span>`).join("") || "<span>Rare, for others</span>"}<span class="rest">${garbs.filter(g => g.hero !== me).map(garbPic).join("")}</span></p>` : "";
    const homes = sure ? [...homesOn(level), ...garbHomesOn(level).filter(g => g.hero === me)] : [];
    return `${row(plainOn(level), false)}${row(raresOn(level).filter(w => !w.hard), true)}${garbRow}${this.hunts(level)}${homes.length ? `<p class="small">Drops for certain the first time: ${listed(homes.map(w => `<b>${w.name}</b> (${SHORT[w.hero]})`))}.</p>` : ""}`;
  }
  /** Weapons and class armors of later maps that harder play brings to this one. stars: those chosen now in the challenge window; without it, for the travel window. */
  private early(level: number, stars?: number): string {
    const p = this.profile(), me = heroOf(p).id, base = stepsOf(p.tier, 0), have = stepsOf(p.tier, stars ?? 0);
    const line = (allW: WeaponType[], allG: ClassArmor[], when: string, on: boolean) => {
      if (!allW.length && !allG.length) return "";
      const mine = [...allW.filter(w => w.hero === me).map(w => `${armPic(w)}<span><b>${w.name}</b></span>`), ...allG.filter(g => g.hero === me).map(g => `${garbPic(g)}<span><b>${g.name}</b></span>`)];
      const rest = [...allW.filter(w => w.hero !== me).map(armPic), ...allG.filter(g => g.hero !== me).map(garbPic)];
      return `<p class="small arms early ${on ? "on" : ""}"><em>${when}</em>${mine.join("")}<span class="rest">${rest.join("")}</span></p>`;
    };
    const rows = line(earlyOn(level, base), garbEarlyOn(level, base), TIERS[p.tier]!, true) + EARLY.stars.slice(0, EARLY.steps - base).map((n, i) => line(stepOn(level, base + i + 1), garbStepOn(level, base + i + 1), `${n} ★`, have > base + i)).join("");
    return rows && `${stars === undefined ? '<p class="small">Weapons of later maps, when you play harder:</p>' : "<h3>Weapons of later maps</h3>"}${rows}`;
  }
  /** The weapons and class armors of this map that are hard to get: those for this hero with their chance now, those of the others as a name. */
  private hunts(level: number): string {
    const p = this.profile(), me = heroOf(p).id;
    const items = [
      ...huntsOn(level).map(w => ({ id: w.id, name: w.name, hero: w.hero, pic: iconUrl(baseOfType(w.id), { style: 0, rarity: 3, dye: null }), bonus: 0 })),
      ...garbHuntsOn(level).map(g => ({ id: g.id, name: g.name, hero: g.hero, pic: iconUrl(baseOfGarb(g.id), { style: g.style, rarity: 3, dye: null, garb: g.id }), bonus: p.tier * 2 })),
    ];
    if (!items.length) return "";
    const mine = items.filter(x => x.hero === me);
    if (!mine.length) return `<p class="small hunt">${items.map(x => `<img src="${x.pic}" alt="">`).join("")}<span>Hard to get: <b>${items.map(x => `${x.name} (${SHORT[x.hero]})`).join(", ")}</b></span></p>`;
    return mine.map(m => {
      const n = p.hunts[m.id] ?? 0;
      return `<p class="small hunt"><img src="${m.pic}" alt=""><span>Hard to get: <b>${m.name}</b><br>${Math.round(huntChance(p, m, m.bonus) * 100)}% when you beat this map${n ? `, after ${n} ${n === 1 ? "time" : "times"} without it` : ""}. Every time adds more, and so do challenge stars.</span></p>`;
    }).join("");
  }
  /** The large map of the land around the hero. The HUD draws it, because it knows what was seen. */
  private area() { return `<button class="land1" data-close aria-label="Map of the area. Close"><canvas></canvas></button><ul class="signs"></ul>`; }
  /** The endless dungeon: where to start, and how deep every class has been. */
  readonly deeps = new Deepest(() => this.profile()); private from = 0;
  private deep(): string {
    const p = this.profile(), h = heroOf(p), starts = startsOf(p), left = playsLeft(p, DEEP_ID, dayNow()), most = Math.max(1, ...HEROES.map(k => deepest(p, k.id))); if (!starts.length) return "<p>The stairs are still closed.</p>";
    // at first the deepest start that this hero can well manage
    if (!starts.includes(this.from)) this.from = [...starts].reverse().find(n => n <= Math.max(1, h.level)) ?? 1;
    const shown = starts.slice(-7), shut = starts.length < 30 ? starts.at(-1)! + DEEP.part : 0, boss = (n: number) => faceOf(ACTS[floorStage(n + DEEP.part - 1).act]!.boss, 40);
    return `${this.friends.wishView()}${this.friends.hosting ? "" : `<p class="small lead">${esc(this.friends.host)} is the host and chooses where to go. You can suggest it.</p>`}
      <div class="abyss"><bdi lang="ar">${DEEP.ar}</bdi><p>Your record</p><b>${deepest(p) || "–"}</b><p>${deepest(p) ? "floors deep" : "Nobody knows how deep it is"}</p></div>
      <h3>Start at</h3><div class="floors">${shown.map(n => `<button data-from="${n}" ${n === this.from ? 'aria-current="true"' : ""} aria-label="Floor ${n}">${boss(n)}<b>${n}</b></button>`).join("")}${shut ? `<button disabled aria-label="Floor ${shut}, still closed">${icon("lock")}<b>${shut}</b></button>` : ""}</div>${shut ? `<p class="small">Beat the leader on floor ${shut - 1} to start at floor ${shut}.</p>` : ""}
      ${floorAhead(this.from)}<p class="tries">${pips(left, PLAYS, "tries left today:" + " ")}<span>${left ? `${left} ${left === 1 ? "try" : "tries"} left today` : "Tomorrow you can go again"}</span></p><div class="row wide"><button data-totravel>Back</button><button class="main" data-go="${DEEP.at + this.from}" ${left ? "" : "disabled"}>${this.goes}</button></div>
      <h3>Your classes</h3><div class="kinds">${HEROES.map(k => { const n = deepest(p, k.id); return `<div>${heroView(dressed(p.heroes[k.id]), 44, 44, "face")}<div>${bars([{ name: k.name, text: n ? `Floor ${n}` : "–", part: n / most }])}</div></div>`; }).join("")}</div>
      <h3>Deepest players</h3><div data-deepest>${this.deeps.view()}</div>`;
  }
  /** The map of a region. A tap on a place shows it below; the next one is chosen at the start. */
  private travel(): string {
    const p = this.profile(), a = ACTS[this.act]!, next = nextStage(p), done = (id: string) => (p.cleared[id] ?? 0) > p.tier, left = (id: string) => playsLeft(p, id, dayNow());
    if (Math.floor(this.spot / 6) !== this.act) this.spot = next.act === this.act ? next.index : this.act * 6;
    const spots = [[14, 74], [31, 44], [48, 70], [62, 36], [76, 66], [88, 32]], s = STAGES[this.spot]!, open = isOpen(p, s.index), low = isReached(p, s.index) ? tooLow(p, s.index) : 0, raiders = s.goal === "boss" ? s.foes : [...s.foes, ...guestsOf(guestLevel(s)).map(q => q.id)], foes = [...raiders.map(id => ({ id, art: FOES[id]!.art, name: FOES[id]!.name, ar: FOES[id]!.ar, about: FOES[id]!.about })), ...(s.goal !== "boss" ? [] : [{ id: a.boss, art: a.boss, name: `${BOSSES[a.boss]!.name} (leader)`, ar: BOSSES[a.boss]!.ar, about: `${BOSSES[a.boss]!.hint}.` }])], foe = foes.find(f => f.id === this.who);
    return `${this.friends.wishView()}${this.friends.hosting ? "" : `<p class="small lead">${esc(this.friends.host)} is the host and chooses the map. You can suggest one.</p>`}${dailyOpen(p) ? this.today.card() : ""}<nav class="tabs" aria-label="Regions">${ACTS.map((x, i) => `<button data-act="${i}" ${i === this.act ? 'aria-current="true"' : ""} ${isReached(p, i * 6) ? "" : "disabled"}>${x.name}</button>`).join("")}</nav>
      ${p.lesson.length ? `<div class="note ask"><span>The gate asks ${p.lesson.length} ${p.lesson.length === 1 ? "word" : "words"} before a new map opens.</span><button class="main" data-learn>Answer</button></div>` : ""}
      <div class="region" style="background-image:url('${artUrl(`sky${a.sky}`)}')"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${spots.map(s => s.join()).join(" ")}"/></svg>${a.maps.map((m, i) => { const x = STAGES[this.act * 6 + i]!; return `<button class="node ${m.goal === "boss" ? "bossy" : ""} ${done(x.id) ? "done" : ""} ${x === next ? "next" : ""} ${isOpen(p, x.index) ? "" : "shut"}" style="left:${spots[i]![0]}%;top:${spots[i]![1]}%" data-spot="${x.index}" ${x === s ? 'aria-current="true"' : ""} aria-label="${m.name}">${m.goal === "boss" ? faceOf(a.boss, 52) : i + 1}</button>`; }).join("")}<p class="where"><b>${a.name}</b> <bdi lang="ar">${a.ar}</bdi></p></div>
      <div class="place"><h3>${s.name}${done(s.id) ? " ✓" : ""} <bdi lang="ar">${s.ar}</bdi></h3><p>${GOAL_TEXT[s.goal]} · level&nbsp;${s.level + BALANCE.tierLevels[p.tier]!}</p>
        ${low ? `<p class="need">Needs a hero of level ${low}. Yours is level ${heroOf(p).level}.</p>` : open ? "" : '<p class="need">Beat the map before it first.</p>'}${isReached(p, s.index) ? this.weapons(s.level, !p.cleared[s.id]) : ""}${canTwist(p, s.index) || (p.tier && isReached(p, s.index)) ? this.early(s.level) : ""}
        ${open ? `<p class="tries">${pips(left(s.id), PLAYS, "tries left today:" + " ")}<span>${left(s.id) ? `${left(s.id)} ${left(s.id) === 1 ? "try" : "tries"} left today` : "Tomorrow you can go again"}</span>${p.stars[s.id] ? `<span class="starline">Best ${p.stars[s.id]} ★</span>` : ""}</p><div class="row wide">${canTwist(p, s.index) ? `<button data-dared="${s.index}">★&nbsp;Challenge</button>` : ""}<button class="main" data-go="${s.index}" ${left(s.id) ? "" : "disabled"}>${this.goes}</button></div>` : ""}</div>
      <div class="row wide"><button data-tasks>${icon("tasks")} Notice board${this.ready()}</button><button data-story>${icon("play")} Story</button></div>
      ${deepOpen(p) ? `<button class="deepway" data-deep><span><b>${DEEP.name}</b> <bdi lang="ar">${DEEP.ar}</bdi></span><span>${deepest(p) ? `Your record: floor ${deepest(p)}` : "How deep can you get?"}</span></button>` : ""}
      <h3>Who waits here</h3><div class="faces">${foes.map(f => `<button data-who="${f.id}" ${f === foe ? 'aria-current="true"' : ""} aria-label="${f.name}">${faceOf(f.art, 46)}</button>`).join("")}</div>${foe ? `<p class="foe"><b>${foe.name} <bdi lang="ar">${foe.ar}</bdi></b><br>${foe.about}</p>${GOOD[foe.id] ? `<p class="best"><b>Good against it</b>${GOOD[foe.id]!.map(id => `<span ${id === p.hero ? 'class="you"' : ""}>${heroView(dressed(p.heroes[id]), 34, 34, "face")}${heroById(id).name}</span>`).join("")}</p>` : ""}` : ""}
      ${tierOpen(p, 1) ? `<h3>Difficulty</h3><div class="tabs even">${TIERS.map((t, i) => `<button data-tier="${i}" ${p.tier === i ? 'aria-current="true"' : ""} ${tierOpen(p, i) ? "" : "disabled"}>${t}</button>`).join("")}</div>` : ""}`;
  }
  /** The story book: every scene the road has led to. */
  private story(): string {
    const p = this.profile(), row = (s: StoryScene) => { const m = STAGES.find(x => x.id === s.map)!, open = canWatch(p, s); return `<button class="scene" data-scene="${s.id}" ${open ? "" : "disabled"}><i>${open ? icon("play") : icon("lock")}</i><span><b>${s.title}${p.story.includes(s.id) ? " ✓" : ""}</b><small>${s.id === "start" ? "How it began" : `${m.name}${s.when === "after" ? ", after the fight" : ""}`}</small></span>${s.when === "after" || s.id === "start" ? "" : `<bdi lang="ar">${m.ar}</bdi>`}</button>`; };
    return `<nav class="tabs" aria-label="Regions">${ACTS.map((x, i) => `<button data-act="${i}" ${i === this.act ? 'aria-current="true"' : ""} ${isReached(p, i * 6, 0) ? "" : "disabled"}>${x.name}</button>`).join("")}</nav><div class="list">${SCENES.filter(s => s.map.startsWith(`${ACTS[this.act]!.id}-`)).map(row).join("")}</div><div class="grown"><button class="switch" data-scenes role="switch" aria-checked="${p.scenes}"><span>Play new scenes by themselves</span><i></i></button></div>${this.fold("arabic", `Your Arabic: ${LEVELS[p.arabic ?? 0]!.name}`, arabicCards(p.arabic ?? 0))}`;
  }
  private hero(): string {
    const p = this.profile(), k = HEROES.find(h => h.id === this.who) ?? heroById(heroOf(p).id), s = p.heroes[k.id], mine = k.id === p.hero, good = strengthsOf(k.id);
    return `<div class="picks five">${HEROES.map(h => `<button class="pick ${p.hero === h.id ? "on" : ""}" data-who="${h.id}" ${h === k ? 'aria-current="true"' : ""}>${heroView(dressed(p.heroes[h.id]), 50, 50, "face")}<b>${SHORT[h.id]}</b><small>Lv ${p.heroes[h.id].level}</small></button>`).join("")}</div>
      <div class="two hero1"><div class="mirror1">${heroView(dressed(s), 170, 200)}</div><div><h3 class="first">${k.name}</h3><p>${k.about}</p>${bars(STRENGTHS.map(x => ({ name: x.name, text: "", part: good[x.id] })))}<ul class="powers"><li>${icon("star")}<span>${k.passive}</span></li></ul></div></div>
      <div class="row wide">${mine ? "<button data-looks>Looks and colours</button>" : `<button class="main" data-hero="${k.id}">Play as ${k.name}</button>`}</div>`;
  }
  private cook(): string {
    const p = this.profile(), head = tabs("data-words", [["", "Kitchen"], ["1", `Words${p.lesson.length ? ` <em>${p.lesson.length}</em>` : ""}`]], this.words ? "1" : "");
    if (!this.words) return `${this.talk("cook")}${head}<div class="list">${SUPPLIES.map(s => { const gold = supplyGold(s, heroOf(p).level); return `<div class="sk"><span class="ic">${emblem(SUPPLY_ART[s.id])}<em>${p.stock[s.id]}</em></span><div><b>${s.name}</b> <bdi lang="ar">${s.ar}</bdi><p>${s.info}</p></div><button data-make="${s.id}" aria-label="Cook ${s.name}" ${p.herbs < s.herbs || p.gold < gold || p.stock[s.id] >= STOCK_MAX ? "disabled" : ""}>${price({ gold, herbs: s.herbs })}</button></div>`; }).join("")}</div>`;
    const known = metWords(p), due = dueWords(p), rest = known.filter(w => !due.includes(w)), q = this.asked, wait = p.lesson.length;
    const grid = (list: Word[]) => `<div class="words">${list.map(x => `<button data-say="${x.ar}"><bdi lang="ar">${x.ar}</bdi><span>${x.tr}</span><b>${wordPic(x, true)}${esc(x.en)}</b>${pips(Math.min(4, knows(p, x)), 4)}</button>`).join("")}</div>`;
    return `${head}${q ? questionView(q.q, q.done) + (q.done !== null ? `<p class="returns">${backText(backIn(p, q.q.word))}</p>` + '<div class="row wide"><button class="main" data-word>Another word</button></div>' : "") : `<div class="row wide">${wait ? `<button class="main" data-learn>Answer ${wait} ${wait === 1 ? "word" : "words"} for the gate</button>` : ""}<button class="${wait ? "" : "main"}" data-word>${due.length ? `Refresh ${due.length} ${due.length === 1 ? "word" : "words"}` : "Ask me a word"}</button></div>`}<h3>Your words</h3>${bars([{ name: "Met", text: `${known.length}/${ALL.length}`, part: known.length / ALL.length }, { name: "Known well", text: String(known.filter(w => knows(p, w) >= 4).length), part: known.filter(w => knows(p, w) >= 4).length / ALL.length }])}${due.length ? `<h3>Back today</h3>${grid(due)}${rest.length ? `<h3>Later</h3>${grid(rest)}` : ""}` : rest.length ? grid(rest) : '<p class="hint">Words on the road signs are collected here.</p>'}`;
  }
  private repair() { const p = this.profile(), c = repairAllCost(p); return `<button class="main" data-repair ${c && p.gold ? "" : "disabled"}>Repair all ${price({ gold: c })}</button>`; }
  private bagMore() { const p = this.profile(), c = bagPrice(p); return p.bagSize >= BAG_MAX ? "" : `<button data-bagmore ${p.gold < c ? "disabled" : ""}>${BALANCE.bagStep} more places ${price({ gold: c })}</button>`; }
  /** How much work is done and waits to be paid. */
  private ready() { const n = this.profile().bounties.filter(bountyDone).length; return n ? ` <b class="chip done">${n} done</b>` : ""; }
  private tasks(): string {
    const p = this.profile(), next = nextStage(p), low = isReached(p, next.index) ? tooLow(p, next.index) : 0, h = heroOf(p);
    return `${low ? `<div class="note">${next.name} needs level ${low}.${bars([{ name: `Level ${h.level}`, text: `${h.xp}/${xpNeeded(h.level)}`, part: h.xp / xpNeeded(h.level) }])}</div>` : ""}${this.said()}<div class="list">${p.bounties.map((b, i) => { const pay = bountyPay(b), done = bountyDone(b); return `<div class="sk ${done ? "ready" : ""}"><div><b>${BOUNTY_KINDS[b.kind].text(b)}</b>${bars([{ name: "", text: `${b.have}/${b.need}`, part: b.have / b.need }])}<p class="pay"><span>${pay.xp.toLocaleString("en")} XP</span>${price({ gold: pay.gold, herbs: pay.herbs })}</p></div>${done ? `<button class="main" data-claim="${i}">Take pay</button>` : ""}</div>`; }).join("")}</div><div class="row wide"><button data-totravel>${icon("map")} Travel</button></div>`;
  }
  /** Every epic and legendary find that was opened. */
  private hall(): string {
    const p = this.profile(), n = (r: number) => p.treasures.filter(t => t.rarity === r).length;
    return `${this.carried()}<div class="purse"><b>${n(4)}</b><span>${T("legendary")}</span><b>${n(3)}</b><span>${T("epic")}</span></div><div class="treasury">${[...p.treasures].sort((a, b) => b.rarity - a.rarity || b.at - a.at).map(t => `<figure style="--c:${rarityColor(t.rarity)}"><img src="${iconUrl(t.base, { style: t.style, rarity: t.rarity, dye: null })}" alt=""><figcaption><b>${plainName(t.base, t.style)}${t.power ? ` ${POWERS[t.power as keyof typeof POWERS].name}` : ""}</b><span>Level ${t.level}${t.at ? ` · ${new Date(t.at).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" })}` : ""}</span></figcaption></figure>`).join("") || '<p class="hint">Nothing yet. The first time you beat a leader, an epic find is certain.</p>'}</div>`;
  }
  /** Which action waits for its new key. */
  private asking: ActionId | "" = "";
  private keys(): string {
    const p = this.profile(), map = keyMap(p.controls, p.binds), acts = actionsOf(p.controls), row = (id: ActionId, name: string) => `<li><span>${name}</span><button data-bind="${id}" ${this.asking === id ? 'aria-current="true"' : ""} aria-label="${name}: ${keyName(map[id][0])}. Change">${this.asking === id ? "Press a key" : keyName(map[id][0])}</button></li>`;
    const list = (title: string, group: string) => { const l = acts.filter(a => a.group === group); return l.length ? `<h3>${title}</h3><ul class="binds">${l.map(a => row(a.id as ActionId, a.name)).join("")}</ul>` : ""; };
    return `${tabs("data-walk", [["click", "Click to walk"], ["keys", "Walk with keys"]], p.controls)}<p class="lead">${p.controls === "click" ? "Right-click the ground to walk and a raider to attack. Skills go where the mouse points." : "Hold the left mouse button to attack. The right one uses skill 1. The arrow keys walk too."}</p><p>Click a key to change it. Esc opens the menu.</p>
      ${this.note ? `<p class="note got" role="status">${this.note}</p>` : ""}${list("Windows", "window")}${list("Walking", "walk")}${list("Fighting", "fight")}
      <div class="row wide"><button data-unbind ${Object.keys(p.binds[p.controls]).length ? "" : "disabled"}>Back to the standard keys</button></div>`;
  }
  /** The next key after a click in the window of the keys. It must not do anything else. */
  private heard(e: KeyboardEvent) {
    const id = this.asking; if (!id || this.open !== "keys") return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    const p = this.profile(), name = (x: ActionId) => ACTIONS.find(a => a.id === x)!.name; if (e.code === "Escape") { this.asking = ""; this.note = ""; this.paint(); return; }
    if (!canBind(e.code)) { this.note = "This key cannot be used. Press another one, or Esc to keep the old one."; play("no"); this.paint(); return; }
    const other = bind(p.controls, p.binds, id, e.code), now = keyMap(p.controls, p.binds); this.asking = ""; this.note = `${name(id)} is now ${esc(keyName(now[id][0]))}.${other ? ` ${name(other)} moved to ${esc(keyName(now[other][0]))}.` : ""}`; this.onSound(); this.changed(true); this.root.querySelector<HTMLElement>(`[data-bind="${id}"]`)?.focus({ preventScroll: true });
  }
  private menu(): string {
    const p = this.profile(), h = heroOf(p), touch = matchMedia("(pointer: coarse)").matches, tile = (attr: string, pic: string, text: string, key?: ActionId) => `<button class="pick" ${attr}>${icon(pic)}<b>${text}</b>${key ? `<kbd>${keyName(keyMap(p.controls, p.binds)[key][0])}</kbd>` : ""}</button>`, turn = (attr: string, text: string, on: boolean) => `<button class="switch" ${attr} role="switch" aria-checked="${on}"><span>${text}</span><i></i></button>`;
    const hands = [["Walk", "Left thumb, or tap the ground"], ["Attack", "Hold the big button, or tap a raider"], ["Skills", "Round buttons"], ["Dodge", "Tap the green arrow, or slide onto it from the big button. Your left thumb gives the direction; without it you roll out of danger"], ["Potion", "Red flask"], ["Stamina, dates, soup", "Small round buttons"], ["Gadget", "Square button"], ["Arrows (Archer)", "Arrow button, tap to change"], ["Companions", "Their faces on the left"], ["Call companions", `Microphone, then say <bdi lang="ar">${CALL.ar}</bdi>`], ["Use", "Tap it, or the button in the middle"]];
    return `${bars([{ name: `Level ${h.level}`, text: h.level < BALANCE.levelMax ? `${h.xp}/${xpNeeded(h.level)}` : "Highest", part: h.level < BALANCE.levelMax ? h.xp / xpNeeded(h.level) : 1 }])}${this.inMap() ? `<div class="row wide"><button class="main" data-camp>${this.friends.link ? (this.friends.hosting ? "Take everyone back to camp" : "Suggest going back to camp") : "Back to camp, keep your loot"}</button></div>` : ""}
      <div class="picks three">${tile("data-tasks", "tasks", `Notice board${this.ready()}`, "tasks")}${tile("data-gadgets", "barrel", "Gadgets", "gadgets")}${tile("data-story", "play", "Story", "story")}${this.inMap() ? "" : tile("data-village", "village", "Village", "village") + tile("data-oasis", "oasis", "Oasis", "oasis")}${this.friends.ready || this.friends.link ? tile("data-party", "party", `Play together${this.friends.link ? `: ${this.friends.members.length}` : this.friends.online.count ? `<small>${this.friends.online.count} online</small>` : ""}`, "party") : ""}</div>
      <div class="stack">${turn("data-sound", "Sound effects", p.sound)}${turn("data-shake", "Screen shake", p.shake)}<div class="sized"><b>Text size</b>${tabs("data-text", TEXT_SIZES.map(([, , name], i) => [String(i), name] as const), String(textStep()))}</div><div class="sized"><b>${T("Language")}</b>${languagePick()}</div>${canListen() ? turn("data-voice", "Answer by speaking Arabic", recall("voice") === "yes") : NO_MIC && import.meta.env.VITE_TEST ? `<p class="small">This test page cannot use your microphone. Speaking works in the real game.</p>` : ""}${canFill() ? turn("data-fill", "Full screen", filled()) : ""}${touch ? "" : `<button data-keys>${icon("keysicon")}See and change the keys</button>`}</div>
      ${!touch ? "" : this.fold("keys", "Controls", `<table>${hands.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`)}
      ${this.fold("tips", "Good to know", "<p>Red shapes on the ground show where a hit will land. Walk out, or dodge right through it. A dodge at the very last moment is perfect: it gives stamina, and your next hits are critical.</p><p>Skills and dodging use stamina. It comes back by itself, faster with basic attacks, and at once with a stamina potion.</p><p>Plates with spikes and glowing vents go off one after the other. Red comes first: wait, then walk through the gap.</p>")}
      <div class="row wide">${ALONE ? "" : `<button data-account>Account: ${esc(account.name)}</button>`}<button class="danger" data-wipe>${this.sure ? "Tap again to delete everything" : "Start over"}</button></div>`;
  }

  /** An item is dragged with the mouse, or with a finger after holding it a moment. Out of the window: on the ground. On the hero: worn. */
  private drag(e: PointerEvent, b: HTMLElement, i: Item) {
    if (e.button || !e.isPrimary) return; const p = this.profile(), touch = e.pointerType !== "mouse", panel = this.root.querySelector<HTMLElement>(".panel")!; let pic: HTMLElement | null = null, zone: HTMLElement | null = null;
    const out = (x: number, y: number) => { const r = panel.getBoundingClientRect(); return x < r.left || x > r.right || y < r.top || y > r.bottom || !!document.elementFromPoint(x, y)?.closest(".dropzone"); };
    const move = (x: number, y: number) => { if (!pic) return; pic.style.transform = `translate(${x - 34}px,${y - (touch ? 74 : 34)}px)`; const o = out(x, y); zone!.classList.toggle("on", o); this.root.querySelector(".doll")?.classList.toggle("on", !o && canWear(p, i) && !!document.elementFromPoint(x, y)?.closest(".doll")); };
    const lift = (x: number, y: number) => { pic = document.createElement("div"); pic.style.pointerEvents = "none"; pic.className = `ghost cell r${i.rarity}`; pic.innerHTML = `<img src="${itemUrl(i)}" alt="">`; pic.style.setProperty("--c", rarityColor(i.rarity)); zone = document.createElement("div"); zone.className = "dropzone"; zone.innerHTML = `${icon("drop")}<span>Drop it here, on the ground</span>`; this.root.append(zone, pic); b.classList.add("lifted"); play("click"); move(x, y); };
    const wait = touch ? setTimeout(() => lift(e.clientX, e.clientY), 260) : 0;
    const moved = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; const far = Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY); if (!pic) { if (touch) { if (far > 9) end(); return; } if (far > 7) lift(m.clientX, m.clientY); } move(m.clientX, m.clientY); };
    const hold = (t: TouchEvent) => { if (pic) t.preventDefault(); }, menu = (t: Event) => t.preventDefault();
    const end = () => { clearTimeout(wait); pic?.remove(); zone?.remove(); b.classList.remove("lifted"); this.root.querySelector(".doll")?.classList.remove("on"); removeEventListener("pointermove", moved); removeEventListener("pointerup", up); removeEventListener("pointercancel", end); removeEventListener("touchmove", hold); removeEventListener("contextmenu", menu); };
    const up = (u: PointerEvent) => { if (u.pointerId !== e.pointerId) return; const lifted = !!pic, gone = lifted && out(u.clientX, u.clientY), worn = lifted && !gone && !!document.elementFromPoint(u.clientX, u.clientY)?.closest(".doll"); end(); if (!lifted) return; this.dragged = performance.now(); if (gone) this.drop(i); else if (worn && canWear(p, i)) { this.chosen = null; this.changed(wearItem(p, i)); } };
    addEventListener("pointermove", moved); addEventListener("pointerup", up); addEventListener("pointercancel", end); addEventListener("touchmove", hold, { passive: false }); if (touch) addEventListener("contextmenu", menu);
  }
  private drop(i: Item) { if (this.chosen === i) this.chosen = null; const ok = this.onDrop(i); this.note = ok ? `${esc(nameOf(i))} lies on the ground. ${this.friends.link ? "Anyone can pick it up now. What nobody takes comes back to you when you travel on." : "Walk away and back to pick it up again."}` : "You cannot drop anything more right now."; this.changed(ok); }

  /** Selects these, or takes them out when all of them are selected. The first one starts it. */
  private mark(items: Item[]) { const picked = (this.picked ??= new Set()), out = items.every(x => picked.has(x)); for (const x of items) if (out) picked.delete(x); else picked.add(x); this.chosen = null; this.note = ""; this.sure = false; play("click"); this.paint(); }

  private wire() {
    const near = () => this.root.querySelector(".body .cell[aria-current], .body .pick[aria-current]")?.scrollIntoView({ block: "nearest" });
    this.on("[data-help]", () => { this.help = !this.help; play("click"); this.paint(); if (this.help) $(".body", this.root).scrollTop = 0; });
    this.on("[data-fold]", e => { const id = e.dataset.fold!; if (!this.folds.delete(id)) this.folds.add(id); play("click"); this.paint(); near(); if (id === "item" && !this.folded(id)) $(".sheet .fold", this.root).scrollIntoView({ block: "start" }); });
    this.on("[data-unpick]", () => { this.chosen = null; this.picked = null; this.sure = false; this.who = ""; play("click"); this.paint(); });
    this.on("[data-who]", e => { this.who = this.who === e.dataset.who && this.open !== "hero" ? "" : e.dataset.who!; play("click"); this.paint(); near(); });
    this.on("[data-window]", e => this.show(e.dataset.window as PanelId)); this.on("[data-spot]", e => { this.spot = Number(e.dataset.spot); play("click"); this.paint(); });
    this.on("[data-words]", e => { this.words = !!e.dataset.words; this.asked = null; play("click"); this.paint(); });
    const p = this.profile(), h = heroOf(p), find = (uid: string) => [...p.bag, ...this.stock, ...(this.market1?.deals.map(d => d.item) ?? []), ...Object.values(h.worn)].find(i => String(i!.uid) === uid) ?? null, choose = (i: Item | null) => { if (performance.now() - this.dragged < 80) return; this.picked = null; this.sure = false; this.chosen = this.chosen === i ? null : i; play("click"); this.paint(); near(); };
    this.on("[data-uid]", e => choose(find(e.dataset.uid!))); this.on("[data-worn]", e => choose(h.worn[e.dataset.worn as Slot] ?? null)); this.on("[data-say]", e => speak(e.dataset.say!));
    if (this.open === "bag") this.root.querySelectorAll<HTMLElement>(".grid [data-uid]").forEach(b => { const x = find(b.dataset.uid!); if (!x) return; if (!this.picked) b.onpointerdown = e => this.drag(e, b, x); b.onclick = e => { if (this.picked || e.ctrlKey || e.metaKey) this.mark([x]); else choose(x); }; });
    this.on("[data-select]", () => { this.picked = this.picked ? null : new Set(); this.chosen = null; this.note = ""; this.sure = false; play("click"); this.paint(); });
    this.on("[data-allof]", e => this.mark(ofRarity(p, Number(e.dataset.allof) as Rarity)));
    const several = [...(this.picked ?? [])], done = (ok: boolean, note: string) => { if (ok) { this.picked = null; this.note = note; } this.sure = false; this.changed(ok); };
    this.on("[data-scrapall]", () => { if (!this.sure && several.some(x => isPrecious(p, x))) { this.sure = true; play("click"); return this.paint(); } const n = scrapSeveral(p, several); done(n > 0, `Scrapped ${several.length}, for ${n} scrap.`); });
    this.on("[data-storeall]", () => done(storeSeveral(p, several), `In the store now: ${several.length} more.`));
    this.on("[data-mergeall1]", () => { const x = mergeItems(p, several, Math.random); this.picked = null; this.sure = false; born(x); });
    this.on("[data-dropall]", () => { const n = several.filter(x => this.onDrop(x)).length; done(n > 0, n < several.length ? `${n} of ${several.length} lie on the ground. There is no room for more right now.` : `On the ground now: ${n}. ${this.friends.link ? "Anyone can pick it up now. What nobody takes comes back to you when you travel on." : "Walk away and back to pick it up again."}`); if (!n) { this.note = "You cannot drop anything more right now."; this.paint(); } });
    this.on("[data-village]", () => this.visit(this.plot)); this.on("[data-oasis]", () => this.show("oasis")); this.on("[data-raise]", e => this.onRaise(e.dataset.raise as BuildId)); this.on("[data-swap]", e => { const [f, t] = e.dataset.swap!.split(",") as [GoodId, GoodId]; this.changed(swap(p, f, t)); }); this.on("[data-store]", () => this.visit("wood")); this.on("[data-plot]", e => { this.plot = e.dataset.plot as PlotId; this.note = ""; this.going = null; play("click"); this.paint(); });
    const made = (ok: boolean) => { this.changed(ok, "level"); if (ok) this.onBuilt(); };
    this.on("[data-build]", e => { const id = e.dataset.build as PlotId, ok = build(p, id); if (ok) this.note = `${plotById(id).name}: level ${plotLevel(p, id)}. ${plotById(id).gives(plotLevel(p, id))}.`; made(ok); });
    this.on("[data-harvest]", () => { const n = p.village.field, f = p.village.food, ok = harvest(p); if (ok) this.note = `Harvested ${n} herbs${f ? ` and ${f} ${f === 1 ? "meal" : "meals"}` : ""}.`; made(ok); }); this.on("[data-lesson]", () => this.onLesson());
    this.on("[data-in]", e => this.changed(putAway(p, p.bag.find(x => String(x.uid) === e.dataset.in)!))); this.on("[data-out]", e => this.changed(takeOut(p, p.store.find(x => String(x.uid) === e.dataset.out)!)));
    this.on("[data-going]", e => { const [unit, star] = e.dataset.going!.split(","); this.going = unit ? { unit, star: Number(star) } : null; this.note = ""; play("click"); this.paint(); }); this.on("[data-send]", e => { const g = this.going!, ok = send(p, g.unit, g.star, e.dataset.send as TripKind); if (ok) { this.note = `${unitById(g.unit)!.name} is on the way.`; this.going = null; } made(ok); });
    this.on("[data-greet]", e => { const t = p.village.trips[Number(e.dataset.greet)]!, r = greet(p, Number(e.dataset.greet), Math.random); if (r) this.note = `${unitById(t.unit)!.name} is back with ${r.item ? `${esc(nameOf(r.item))}, level ${r.item.level}. It is in your bag` : `${r.n} ${r.kind}`}.`; else this.note = "Your bag is full. Make room for the find first."; made(!!r); });
    this.on("[data-talk]", e => this.onTalk(e.dataset.talk as PersonId));
    this.on("[data-drop]", () => this.drop(this.chosen!));
    const i = this.chosen;
    this.on("[data-wear]", () => this.changed(wearItem(p, i!))); this.on("[data-scrap]", () => { const ok = scrapItem(p, i!); this.chosen = null; this.changed(ok); });
    const born = (x: Item | null) => { if (x) { this.note = `Made: ${esc(nameOf(x))} (${RARITIES[x.rarity]!.name})`; this.chosen = x; } this.changed(!!x, "level"); };
    this.on("[data-merge1]", () => born(mergeItems(p, mergeWith(p, i!), Math.random))); this.on("[data-fuse]", e => born(mergeItems(p, mergeGroups(p)[Number(e.dataset.fuse)]!.slice(0, mergeNeed(mergeGroups(p)[Number(e.dataset.fuse)]![0]!)), Math.random)));
    this.on("[data-mergeall]", () => { let n = 0, last: Item | null = null; for (let k = 0; k < 60; k++) { const g = mergeGroups(p).filter(g => g[0]!.rarity < 3).map(g => g.filter(x => !this.better(x))).find(g => g.length && g.length >= mergeNeed(g[0]!) && p.gold >= mergeCost(g[0]!)); if (!g) break; last = mergeItems(p, g.slice(0, mergeNeed(g[0]!)), Math.random); n++; } this.note = n ? `Merged ${n} ${n === 1 ? "time" : "times"}. Last made: ${esc(nameOf(last!))}` : "Nothing to merge now: you need 3 to 6 of the same kind and rarity, and gold"; this.chosen = null; this.changed(n > 0, "level"); });
    this.on("[data-repair]", () => { const n = repairAll(p); this.changed(n > 0, "level"); }); this.on("[data-bagmore]", () => this.changed(biggerBag(p), "level")); this.on("[data-make]", e => this.changed(cookOne(p, e.dataset.make as SupplyId)));
    this.on("[data-arrow]", e => this.changed(makeArrows(p, e.dataset.arrow as ArrowId))); this.on("[data-nock]", e => { const id = e.dataset.nock; loadArrow(p, id && id in ARROW ? (id as ArrowId) : null); this.changed(true); });
    this.on("[data-tasks]", () => this.show("tasks")); this.on("[data-deep]", () => { this.from = 0; this.show("deep"); void this.deeps.load(); }); this.on("[data-from]", e => { this.from = Number(e.dataset.from); play("click"); this.paint(); }); this.on("[data-totravel]", () => { if (this.inMap()) return this.close(); this.show("travel"); }); this.on("[data-claim]", e => this.onQuest(Number(e.dataset.claim)));
    this.on("[data-daily]", () => this.show("daily")); this.on("[data-old]", e => { play("click"); this.today.turn(!!e.dataset.old); this.paint(); }); this.on("[data-race]", () => { play("open"); this.onDaily(); });
    this.on("[data-hall]", () => this.show("hall")); this.on("[data-unseal]", () => this.onOpen(i!)); this.on("[data-learn]", () => this.onLearn());
    this.on("[data-mode]", e => { this.mode = e.dataset.mode as ""; this.chosen = null; this.note = ""; play("click"); this.paint(); });
    this.on("[data-mergeu]", e => { const s = Number(e.dataset.star), ok = mergeUnit(p, e.dataset.mergeu!, s); if (ok) this.note = `${UNITS.find(u => u.id === e.dataset.mergeu)!.name} now has ${s + 1} stars. ${STAR_TEXT[s]}`; this.changed(ok, "level"); });
    this.on("[data-allunits]", () => { const n = mergeAllUnits(p); this.note = `Merged ${n} ${n === 1 ? "time" : "times"}`; this.changed(n > 0, "level"); }); this.on("[data-team]", e => this.changed(toggleTeam(p, e.dataset.team!))); this.on("[data-hire]", e => this.changed(hire(p, e.dataset.hire!), "level"));
    this.on("[data-story]", () => this.show("story", this.open === "travel" ? this.act : undefined)); this.on("[data-scene]", e => this.onScene(e.dataset.scene!)); this.on("[data-arabic]", e => { p.arabic = Number(e.dataset.arabic); this.changed(true); }); this.on("[data-scenes]", () => { p.scenes = !p.scenes; this.changed(true); });
    wireLanguage(this.root); this.on("[data-walk]", e => { p.controls = e.dataset.walk as "click"; p.asked = true; this.asking = ""; this.note = ""; this.onSound(); this.changed(true); }); this.on("[data-gadgets]", () => this.show("gadgets")); this.on("[data-text]", e => { remember("text", TEXT_SIZES[Number(e.dataset.text)]![0]); applyText(); this.changed(true); }); this.on("[data-tool]", e => this.changed(toggleGadget(p, e.dataset.tool as GadgetId)));
    this.on("[data-craft]", e => { const [uid, n, c] = e.dataset.craft!.split(","), x = Object.values(h.worn).find(i => String(i.uid) === uid); this.changed(!!x && raiseCraft(h, x, Number(n), Number(c) as 0 | 1), "level"); });
    this.on("[data-dared]", e => { this.dare = Number(e.dataset.dared); this.show("challenge"); }); this.on("[data-twist]", e => { const id = e.dataset.twist as TwistId; if (!this.twists.delete(id)) this.twists.add(id); play("click"); this.paint(); }); this.on("[data-dare]", () => { play("open"); this.onTravel(this.dare, readTwists([...this.twists])); });
    this.on("[data-take]", () => this.changed(takeOff(p, slotOf(i!))));
    this.on("[data-best]", () => { let n = 0; for (const x of [...p.bag]) if (this.better(x) && wearItem(p, x)) n++; this.chosen = null; this.changed(n > 0); }); this.on("[data-junk]", () => { this.chosen = null; const keep = p.bag.filter(x => x.rarity <= 1 && this.better(x)); p.bag = p.bag.filter(x => !keep.includes(x)); const n = scrapAll(p, 1); p.bag.push(...keep); this.changed(n > 0); });
    const auto = this.root.querySelector<HTMLSelectElement>("#auto"); if (auto) { auto.value = String(p.autoScrap); auto.onchange = () => { p.autoScrap = Number(auto.value); this.onChange(); }; }
    this.on("[data-skill]", e => this.changed(raiseSkill(h, e.dataset.skill!), "level")); this.on("[data-talent]", e => this.changed(raiseTalent(h, e.dataset.talent as TalentId), "level")); this.on("[data-reset]", () => { h.ranks = {}; h.talents = {}; this.changed(true); });
    this.on("[data-up]", () => this.changed(upgradeItem(p, i!), "level")); this.on("[data-bargain]", () => { const d = this.market1?.deals.find(d => d.item === i); if (d) this.onBargain(d); }); this.on("[data-buy]", () => { const ok = buyItem(p, i!); if (ok) { this.stock = this.stock.filter(x => x !== i); this.chosen = null; } this.changed(ok); });
    this.on("[data-looks]", () => this.show("looks")); this.on("[data-place]", e => { this.place = e.dataset.place as Slot; play("click"); this.paint(); }); this.on("[data-look1]", e => this.changed(setLook(p, this.place, e.dataset.look1 === "own" ? null : Number(e.dataset.look1)))); this.on("[data-dye]", e => this.changed(setDye(p, this.place, Number(e.dataset.dye))));
    this.on("[data-dyeall]", () => { const d = h.dye[this.place] ?? 0; for (const s of SLOTS) if (s !== "weapon") setDye(p, s, d); this.changed(true); }); this.on("[data-plain]", () => { h.look = {}; h.dye = {}; this.changed(true); });
    const view = this.root.querySelector<HTMLElement>("canvas[data-act]"); if (view) view.dataset.act = this.act2; this.on("[data-act2]", e => { this.act2 = e.dataset.act2!; this.paint(); });
    this.on("button[data-act]", e => { this.act = Number(e.dataset.act); play("click"); this.paint(); }); this.on("[data-go]", e => { play("open"); this.onTravel(Number(e.dataset.go)); }); this.on("[data-tier]", e => { p.tier = Number(e.dataset.tier); this.act = nextStage(p).act; this.changed(true); });
    if (this.open === "party") this.friends.wire(this.root); this.on("[data-agree]", () => { play("open"); this.friends.agree(); this.close(); }); this.on("[data-refuse]", () => { play("click"); this.friends.link?.send({ k: "wait" }); }); this.on("[data-party]", () => this.show("party")); this.on("[data-seen]", () => { p.seen = !p.seen; this.changed(true); this.friends.online.now(); });
    this.on("[data-hero]", e => this.onHero(e.dataset.hero as HeroId)); this.on("[data-camp]", () => this.onCamp()); this.on("[data-sound]", () => { p.sound = !p.sound; this.onSound(); this.changed(true); }); this.on("[data-voice]", () => { remember("voice", recall("voice") === "yes" ? "no" : "yes"); play("click"); this.paint(); }); this.on("[data-fill]", () => { play("click"); void fillScreen(!filled()).then(() => { if (this.open === "menu") this.paint(); }); }); this.on("[data-shake]", () => { p.shake = !p.shake; this.onSound(); this.changed(true); });
    this.on("[data-keys]", () => this.show("keys")); this.on("[data-bind]", e => { const id = e.dataset.bind as ActionId; this.asking = this.asking === id ? "" : id; this.note = ""; play("click"); this.paint(); }); this.on("[data-unbind]", () => { p.binds[p.controls] = {}; this.asking = ""; this.note = "All keys are back to the standard."; this.onSound(); this.changed(true); });
    this.on("[data-account]", () => { play("click"); this.onAccount(); }); this.on("[data-wipe]", () => { if (this.sure) return this.onReset(); this.sure = true; this.paint(); });
    this.on("[data-word]", () => { const all = metWords(p), w = all.length > 4 || dueWords(p).length ? pickWord(p, all, Math.random) : TAUGHT[Math.floor(Math.random() * 5)]!; this.asked = { q: questionFor(p, w, Math.random, canSpeak()), done: null }; this.paint(); if (this.asked.q.ask === "hear" || this.asked.q.ask === "dictate") speak(w.ar); });
    if (this.open === "cook" && this.words && this.asked?.done === null) { const a = this.asked; wireQuestion(this.root, a.q, (right, given) => { a.done = given; answered(p, a.q.word, right); if (right) p.scrap += wordPay(p); if (a.q.ask !== "hear") speak(a.q.word.ar); play(right ? "win" : "no"); this.onChange(); this.paint(); }); }
  }
}
