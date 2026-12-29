import { T } from "../lang";
import { pronounce } from "../core/script";
import { ARROW, ARROWS } from "../content/arrows";
import { usesArrows } from "../core/arrows";
import { CALL, OTHER_CALLS } from "../content/calls";
import { callChoice, isCall } from "../core/calls";
import { listen, stopListening, voiceNew, voiceOn, whyOff } from "../platform/voice";
import { plotById } from "../content/village";
import { buildingById, GOODS, isBuilding, type BuildId, type Goods } from "../content/oasis";
import { anyToRaise, BUILD_AT, builtLevel, canRaise, noGoods, oasisDone, oasisGives, oasisSize, raise, wordsFor } from "../core/oasis";
import { buildingUrl, emptyTop } from "../render/oasis";
import { price } from "./parts";
import { endLesson, lessonPay, lessonReady, passMap, schoolWords, welcome } from "../core/village";
import { GADGET, type GadgetId } from "../content/gadgets";
import type { TwistId } from "../content/twists";
import { gadgetLevel } from "../core/gadgets";
import { countPlay, PLAYS, playsLeft } from "../core/plays";
import { applyText, dayNow, recall, remember } from "../platform/device";
import { BALANCE, COMEBACK, PARTY } from "../content/balance";
import { BOSSES } from "../content/foes";
import { ACTS, GOAL_TEXT, STAGES, type Stage } from "../content/acts";
import { heroById, HEROES, type HeroId } from "../content/heroes";
import { RARITIES } from "../content/items";
import { Game, noInput, type GameEvent, type Word } from "../core/game";
import { nameOf, oddsOf, type Item } from "../core/items";
import { buyItem, heroOf, newProfile, mustLearn, tooLow, unseal, wearItem, type Profile } from "../core/profile";
import { bountyDone, fillBoard, track } from "../core/bounties";
import { SUPPLY } from "../content/supplies";
import { account, ALONE } from "../platform/account";
import { buzz, guardBack, isTouch, speak } from "../platform/device";
import { play, readyVoices, say as sayLine, setSound, wakeSound, type Sound } from "../platform/sound";
import { newHero } from "../core/hero";
import { dressed } from "../core/look";
import { STRENGTHS, strengthsOf } from "../core/strengths";
import { itemUrl } from "../render/armor";
import { heroView, loadHeads, showHeroes } from "../render/rig";
import { Scene } from "../render/scene";
import { rarityColor } from "../render/shapes";
import { $, esc } from "./dom";
import { orderAt } from "../core/orders";
import { unitById } from "../content/units";
import { artUrl, pictureOf } from "../render/art";
import { loadItemArt } from "../render/itemart";
import { accountWindow, passGate, stopScreen } from "./gate";
import { Hud } from "./hud";
import { setPointers } from "./pointer";
import { findOf, findsView, playEnd, wireOffer, xpView, type Find } from "./rewards";
import { betterFinds, gainOf, type Standing } from "../core/rewards";
import type { ActionId } from "../core/keys";
import { Controls } from "./input";
import { arabicCards, Panels, walkCards } from "./panels";
import { questionView, runLesson, voiceReady, wireQuestion, wordCard } from "./quiz";
import { aloud, lessonOf, meet, quickQuestion, answered, sealOf, sealWords, setLesson, wordOf } from "../core/words";
import { runTalk } from "./talk";
import type { PersonId } from "../content/talks";
import { endTalk, nextTalk } from "../core/talks";
import { costOf, openMarket, type Market } from "../core/market";
import { runMarket } from "./market";
import { runKeeper, ruleText, KEEPER, TELLER } from "./keeper";
import { GATE_ANSWERS, nextRule } from "../core/grammar";
import { guestLevel, guestsOf } from "../core/team";
import { AILS, VOICES, voiceOf } from "../content/ails";
import { clueOf, picksOf, wantOf, wayOf } from "../core/keepers";
import { CALLS, callText, GUIDE, LOST, notThis, SIDES, THANKS, wareById } from "../content/wayfarers";
import { hueById, HUES, MARKS } from "../content/riddles";
import { clock, countDaily, dailyLeft, dailyOf, dailySeed, dailyTwists } from "../core/daily";
import { Daily } from "./daily";
import { ASIDE } from "../net/online";
import { Online } from "./online";
import { Party } from "./party";
import { Film } from "./film";
import { DEEP, DEEP_ID, stageAt } from "../content/deep";
import { boonsFor, comeAlong, deepest, goesDown, isBelow, withBoon } from "../core/deep";
import { showStairs, type Dive, type Stairs } from "./stairs";
import { loadTest, saveTest, TestTools } from "./test";
import { sceneById, type StoryScene } from "../content/story";
import { dueScenes, sawScene } from "../core/story";
import { Mirror } from "../net/mirror";
import type { ToClient } from "../net/protocol";

const STEP = 1 / 60;
/** Milliseconds in the background, until friends go on without this hero. */
const REST = 15_000;
const TOOL_SOUND: Partial<Record<GadgetId, Sound>> = { firework: "rocket", oil: "flame", plates: "iron", kettle: "potion", coffee: "potion", flag: "wood", catapult: "wood", boots: "dodge", bush: "leaves", hive: "buzz", whistle: "whistle" };
/** The day is not saved: otherwise a page that only stands open would have something new every morning. */
const store = (p: Profile) => { p.today = dayNow(); if (import.meta.env.VITE_TEST) { saveTest({ ...p, today: 0 }); return; } account.store({ ...p, today: 0 }); };
/** What was found since then, as pictures and numbers. */
const goodsText = (p: Profile, since: Goods) => { const got = Object.fromEntries(GOODS.map(g => [g.id, Math.max(0, p.goods[g.id] - since[g.id])])) as Goods; return GOODS.some(g => got[g.id]) ? price(got) : ""; };
/** Holds everything together: the loop, the camp, the maps and the windows. */
export class App {
  profile = newProfile(); readonly scene = new Scene(); private controls: Controls; private hud: Hud; private panels: Panels; game: Game | null = null; private screen: HTMLElement; private last = 0; private left = 0; private hold = 0; private lastStop = 0; private saveWait = 0; private busy = false; private over = false; private loot: Find[] = []; /** Level and XP when this map, or the way down into the endless dungeon, began. */ private began: Standing & { hero: string } = { hero: "", level: 1, xp: 0 }; private modal = false; private online = new Online(() => this.profile, () => (this.game && this.profile.hero ? { hero: this.profile.hero, level: heroOf(this.profile).level, stage: this.game.stage ? (this.game.stage.daily ? ASIDE : this.game.stage.index) : null, party: !!this.party.link } : null)); private party = new Party(() => this.profile, this.online); private daily = new Daily(() => this.profile); private pending: string | null = Party.invited(); private resting = 0;
  /** The game, when it is played with friends. */ private get shared() { return this.game instanceof Mirror ? this.game : null; }
  constructor(private root: HTMLElement) {
    this.screen = $("#screen", root); this.controls = new Controls(root, () => root.querySelector("#stick")); this.hud = new Hud($("#hud", root), this.controls); this.panels = new Panels(this.screen, () => this.profile, this.party, this.daily);
    this.hud.onOpen = id => this.openPanel(id); this.hud.large = () => (this.panels.open === "area" ? this.screen.querySelector<HTMLElement>(".panel.area") : null); this.hud.onCall = () => this.call(); this.hud.onChoice = ar => this.chosen(ar); this.hud.onUse = () => this.use(); const p = this.panels;
    p.onChange = () => { if (this.game) { this.game.refresh(); this.scene.dress(); this.hud.dress(); } this.party.link?.gear(); store(this.profile); }; p.onClose = () => { this.controls.active = true; this.controls.release(); }; p.inMap = () => !!this.game?.stage; p.onTravel = (n, tw) => this.go(n, tw); p.onCamp = () => this.go(null); p.onDaily = () => this.race(); p.onDrop = i => !!this.game && !this.over && this.game.putDown(i); p.onBuilt = () => this.scene.village(); p.onLesson = () => this.school(); p.onRaise = id => this.raise(id); p.onQuest = at => this.quest(at); p.onTalk = who => this.talk(who); p.onOpen = i => this.openFind(i); p.onLearn = () => this.learn(() => { this.closeModal(); this.hud.toast("The gate is open for a new map"); }, () => this.closeModal()); this.wireParty();
    p.onHero = id => { this.profile.hero = id; if (this.shared) { this.shared.refresh(); this.party.link!.gear(); store(this.profile); this.scene.mateAgain(this.shared.id); this.hud.show(this.shared); this.panels.close(); } else void this.enter(null); }; p.onSound = () => this.applySettings(); p.onReset = () => { this.busy = true; this.profile = newProfile(); store(this.profile); void account.flush().finally(() => location.reload()); };
    p.onScene = id => { void this.watch([sceneById(id)!]).then(on => { if (on && !this.busy && !this.over) { this.controls.active = false; this.panels.show("story", STAGES.find(s => s.id === sceneById(id)!.map)!.act); } }); };
    p.onAccount = () => { this.panels.open = null; this.modal = true; this.controls.active = false; accountWindow(this.screen, () => { this.closeModal(); this.openPanel("menu"); }); };
    account.onStop = why => { this.online.stop(); this.busy = true; this.controls.active = false; this.controls.release(); this.party.link?.stop(); stopScreen(this.root, why); };
    this.controls.onKey = c => { if (this.modal || !this.game) return; if (c === "Escape") return this.panels.open ? this.panels.close() : this.openPanel("menu"); const on = (id: ActionId) => this.controls.map[id].includes(c);
      const id = (["bag", "skills", "units", "area", "tasks", "gadgets", "story", "village", "oasis", "party"] as const).find(on); if (id) { if (((id !== "village" && id !== "oasis") || !this.game.stage) && (id !== "party" || this.hud.canParty)) this.toggle(id); return; }
      if (this.panels.open) return; if (on("call")) this.call(); else if (on("use")) this.use();
    };
    this.controls.onOrder = (x, y, fresh, loose) => {
      const g = this.game; if (!g || this.modal || this.over || this.panels.open) return;
      const r = this.root.getBoundingClientRect(), at = this.scene.pointAt(x - r.left, y - r.top), o = orderAt(g, at.x, at.y); if (!o || (loose && !o.foe && !o.thing)) return;
      // while the button is held the hero follows the mouse, but keeps the raider that was clicked
      if (!fresh && (g.order?.foe || g.order?.thing || o.thing)) return;
      if (!fresh && g.order && g.order.way) { o.way = g.order.way; o.wayX = g.order.wayX; o.wayY = g.order.wayY; o.wait = g.order.wait; }
      g.order = o; if (fresh) this.scene.fx.pointer(o.x, o.y, o.foe ? "#ff5a3c" : "#8ff08a");
    };
    if (import.meta.env.VITE_TEST) this.test = new TestTools(this.root, this.screen, {
        profile: () => this.profile, game: () => this.game, free: () => !this.modal && !this.over && !this.busy && !this.panels.open, open: () => { this.modal = true; this.controls.active = false; this.controls.release(); play("open"); }, close: () => this.closeModal(),
        changed: () => { this.panels.onChange(); play("pick"); }, enter: at => void this.enter(at), restart: p => { this.busy = true; this.profile = p; store(p); location.reload(); },
    });
    this.controls.onStop = () => { if (this.game) this.game.order = null; };
    this.controls.onNearest = () => { const g = this.game, f = g?.target(9); if (g && f) { g.order = orderAt(g, f.x, f.y, true); this.scene.fx.pointer(f.x, f.y, "#ff5a3c"); } };
    if (isTouch()) guardBack(() => { if (this.modal || this.busy || !this.game) return !!this.game; if (!this.panels.open) { this.openPanel("menu"); return true; } if (this.panels.open === "menu") return false; this.panels.close(); return true; });
    addEventListener("pointerdown", wakeSound); addEventListener("keydown", wakeSound); document.addEventListener("visibilitychange", () => { if (!document.hidden) { this.profile.today = dayNow(); clearTimeout(this.resting); this.party.link?.hurry(); } if (document.hidden) { if (this.game && !this.shared) { this.game.reclaim(); } store(this.profile); void account.flush(true); if (this.party.link) { clearTimeout(this.resting); this.resting = window.setTimeout(() => this.party.link?.pause(), REST); } if (this.shared) { this.controls.release(); this.shared.still(); } else if (this.game?.stage && !this.over && !this.panels.open && !this.modal) this.openPanel("menu"); } });
  }
  async start() {
    applyText(); setPointers();
    await Promise.all(["40px Lalezar", "800 16px Nunito", "700 30px 'Noto Naskh Arabic'"].map(f => document.fonts.load(f, f.includes("Naskh") ? "ض" : "A").catch(() => [])));
    await Promise.all([this.scene.start(this.root), loadHeads()]); void loadItemArt(); this.scene.mood.onBeat = () => { if (!this.panels.open && !this.modal) play("heart"); }; $("#loading", this.root).remove(); (window as { startWorked?: () => void }).startWorked?.();
    if (!ALONE) await passGate(this.screen); this.profile = import.meta.env.VITE_TEST ? loadTest() : account.load(); this.profile.today = dayNow(); fillBoard(this.profile, Math.random); this.applySettings();
    if (!this.profile.hero && this.profile.arabic === null) await this.askArabic();
    if (!this.profile.asked && matchMedia("(pointer: fine)").matches) await this.askWalk();
    requestAnimationFrame(t => this.frame(t));
    void this.party.look(); if (ALONE && !this.party.ready) await this.party.look(); if (ALONE && !this.party.ready) this.pending = null; if (!this.profile.hero) this.title(); else { await this.enter(null); this.accept(); }
  }
  private keysWere = "";
  private applySettings() { const keys = JSON.stringify([this.profile.controls, this.profile.binds]); if (this.keysWere !== keys) { this.keysWere = keys; this.controls.use(this.profile.controls, this.profile.binds); if (this.game) this.hud.show(this.game); } setSound(this.profile.sound); this.scene.shaking = this.profile.shake && !matchMedia("(prefers-reduced-motion: reduce)").matches; }
  /** Before the first journey: how the player wants to walk. The menu can change it at any time. */
  private askWalk() { return new Promise<void>(done => { this.modal = true; this.screen.innerHTML = `<section class="title" style="background-image:url('${artUrl("sky0")}')"><div class="modal walkask"><h2>How do you want to walk?</h2><p>You can change this at any time in the menu.</p>${walkCards()}</div></section>`; this.screen.querySelectorAll<HTMLElement>("[data-walk]").forEach(b => (b.onclick = () => { this.profile.controls = b.dataset.walk as "click"; this.profile.asked = true; store(this.profile); this.applySettings(); this.screen.innerHTML = ""; this.modal = false; done(); })); }); }
  /** How much Arabic the player knows. The scenes of the story start there and get harder on the way. */
  private askArabic() { return new Promise<void>(done => { this.modal = true; this.screen.innerHTML = `<section class="title" style="background-image:url('${artUrl("sky0")}')"><div class="modal walkask"><h2>How much Arabic do you know?</h2><p>The people in the story speak Arabic and ask you about it. It gets harder on the way. You can change this at any time in the Story window.</p>${arabicCards()}</div></section>`; this.screen.querySelectorAll<HTMLElement>("[data-arabic]").forEach(b => (b.onclick = () => { play("click"); this.profile.arabic = Number(b.dataset.arabic); store(this.profile); this.screen.innerHTML = ""; this.modal = false; done(); })); }); }
  /** The choice of the first hero: all five at once, and more about the one that was tapped. */
  private title() {
    this.modal = true;
    const show = (id: HeroId) => {
      const k = heroById(id), good = strengthsOf(id);
      this.screen.innerHTML = `<section class="title choose" style="background-image:url('${artUrl("sky0")}')"><div class="name"><h1>Rihla</h1><p lang="ar">رِحْلَة</p></div><p class="sub">The raiders of the Great Garden have cut the caravan road. Choose who will open it again.</p><div class="five">${HEROES.map(h => `<button data-pick="${h.id}" ${h.id === id ? 'aria-current="true"' : ""}>${heroView(dressed(newHero(h.id)), 96, 100)}<b>${h.name}</b></button>`).join("")}</div>
        <div class="about"><p>${k.about}</p><div class="gauges">${STRENGTHS.map(s => { const n = Math.round(good[s.id] * 100); return `<span>${s.name}<i role="img" aria-label="${n} of 100"><u style="width:${n}%"></u></i></span>`; }).join("")}</div><button class="main" data-hero="${id}">Play as ${k.name}</button></div></section>`;
      this.screen.querySelectorAll<HTMLElement>("[data-pick]").forEach(b => (b.onclick = () => { const top = $(".title", this.screen).scrollTop; play("click"); show(b.dataset.pick as HeroId); $(".title", this.screen).scrollTop = top; $(`[data-pick="${b.dataset.pick}"]`, this.screen).focus({ preventScroll: true }); }));
      $("[data-hero]", this.screen).onclick = () => { this.profile.hero = id; store(this.profile); if (this.pending) void this.enter(null).then(() => this.accept()); else void this.enter(0); };
    };
    show(HEROES[0]!.id);
  }
  /** The words of this map, and how slow time goes after a great find. */
  private lesson: Word[] = []; private slow = 0;
  /** Asks the words of the gate; then a new map can open. */
  private learn(then: () => void, later: () => void, lead = "Answer them all and the next road opens.") {
    this.hud.word("");
    const words = this.profile.lesson.map(wordOf).filter((w): w is Word => !!w); if (!words.length) { this.profile.lesson = []; then(); return; }
    this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release();
    runLesson(this.screen, this.profile, { title: "Words of the gate", lead, words, done: () => { this.learning = false; this.putOff = false; this.profile.lesson = []; store(this.profile); play("win"); then(); }, later: () => { this.learning = false; store(this.profile); later(); } }); this.learning = true;
  }
  /** With friends nobody waits for words: they come along to the next map, where the player is safe while answering. Whoever puts them off there and is the host answers them before choosing another map. */
  private putOff = false;
  private learnHere(g: Game, then: () => void) {
    const link = this.party.link, back = () => { link?.send({ k: "story", on: false }); this.closeModal(); if (this.game === g && !this.busy) then(); };
    link?.send({ k: "story", on: true }); this.learn(back, () => { this.putOff = true; back(); }, "Your friends go on. You are safe.");
  }
  /** Wood, seeds and water when this map began. */ private brought = noGoods();
  private learning = false; /** This player came when the map was already over: nothing is counted twice. */ private stale = false;
  /** The screen shows another journey than g. A new connection gives the same journey a new copy. */
  private gone(g: Game) { return this.game !== g && !(g instanceof Mirror && this.shared?.run === g.run); }
  /** Shows the end of the map again, with so many words left. */ private showEnd: (words: number) => void = () => {};
  /** The player calls the companions: with the voice, or by choosing the right word. */
  private misses = 0;
  private call() {
    const g = this.game; if (!g?.stage || this.modal || this.over || this.busy || this.panels.open || !g.allies.length || g.hero.dead) return;
    if (this.hud.choosing) { this.hud.says(""); return; } if (g.me.callWait > 0) { this.hud.toast(`Your companions can come again in ${Math.ceil(g.me.callWait)} seconds`); return; }
    if (voiceNew()) { this.modal = true; this.controls.active = false; this.controls.release(); voiceReady(this.screen, () => { this.closeModal(); this.call(); }, `Say <bdi lang="ar" class="arabic">${CALL.ar}</bdi> (${CALL.tr}, "${CALL.en}") and your companions run to you. Those who are knocked out get up again. Chests, quests and the gate ask for words too.`); return; } if (!voiceOn() || this.misses >= 3) { this.misses = 0; this.choose(); return; }
    this.hud.says(`Say <bdi lang="ar">${CALL.ar}</bdi> <small>${CALL.tr}</small>`, true);
    listen(isCall, (r, text) => {
      if (this.game !== g) return; this.hud.says(""); if (r === "yes") { this.misses = 0; this.come(); return; }
      if (r === "off") { this.hud.toast(whyOff()); this.choose(); return; }
      this.misses++; this.hud.toast(r === "quiet" ? `Nothing heard. Press again and say <bdi lang="ar">${CALL.ar}</bdi>` : `Heard: <bdi lang="ar">${esc(text.slice(0, 40))}</bdi>. Try <bdi lang="ar">${CALL.ar}</bdi> (${CALL.tr})`);
    }, [CALL.ar], now => { if (this.game === g && now !== "Listening") this.hud.says(now, true); else if (this.game === g) this.hud.says(`Say <bdi lang="ar">${CALL.ar}</bdi> <small>${CALL.tr}</small>`, true); });
  }
  private come() { if (this.modal || this.over || this.busy) return; this.controls.press("unit", 3); }
  private choose() { this.hud.says(`<b>Which one is "${CALL.en}"?</b>${callChoice(Math.random).map(ar => `<button data-choice="${ar}"><bdi lang="ar">${ar}</bdi></button>`).join("")}`); }
  private chosen(ar: string) { if (ar === CALL.ar) { this.hud.says(""); this.come(); } else { const o = OTHER_CALLS.find(x => x.ar === ar)!; play("click"); this.hud.toast(`<bdi lang="ar">${ar}</bdi> means "${o.en}"`); this.choose(); } }
  /** A lesson of the teacher in the camp. */
  private school() {
    if (!lessonReady(this.profile)) return; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); const back = () => { store(this.profile); this.closeModal(); this.scene.village(); if (!this.busy) { this.controls.active = false; this.panels.visit("school"); } };
    runLesson(this.screen, this.profile, { title: "Lesson", lead: "The teacher is happy to see you.", words: schoolWords(this.profile, Math.random), later: back, done: () => { const pay = lessonPay(this.profile), up = endLesson(this.profile); play(up > 0 ? "level" : "win"); if (this.game) { this.game.refresh(); } this.party.link?.gear(); back(); this.hud.toast(`Lesson done: +${pay.toLocaleString("en")} XP${up > 0 ? `. You are now level ${heroOf(this.profile).level}!` : ""}`, "#ffd35c"); } });
  }
  /** Builds a level in the oasis: its words come first, and with every right answer the building rises. */
  private raise(id: BuildId) {
    if (!canRaise(this.profile, id) || this.game?.stage) return; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word("");
    const b = buildingById(id), n = builtLevel(this.profile, id) + 1, old = n > 1 ? buildingUrl(id, n - 1) : "", now = buildingUrl(id, n), free = Math.max(0, emptyTop(id, n) * 100 - 3);
    runLesson(this.screen, this.profile, {
      title: n > 1 ? `${b.name}, level ${n}` : `Build the ${b.name.toLowerCase()}`, lead: "With every right answer it grows.", words: wordsFor(id, n), top: part => `<div class="rising" role="img" aria-label="${Math.round(part * 100)}% built" style="--free:${-free.toFixed(1)}%">${old ? `<img src="${old}" alt="">` : `<img class="plan" src="${now}" alt="">`}<img src="${now}" alt="" style="clip-path:inset(${Math.round(86 - part * (86 - free))}% 0 0 0)"></div>`,
      later: () => { store(this.profile); this.closeModal(); if (!this.busy) { this.controls.active = false; this.panels.toOasis(id); } },
      done: () => {
        const ok = raise(this.profile, id); store(this.profile); this.closeModal(); const g = this.game; if (!ok || !g || g.stage || this.busy) return;
        // the player should see it stand; with friends the room decides where the hero is
        if (!g.shared) { const at = BUILD_AT[id].front; g.hero.x = at.x; g.hero.y = at.y; g.order = null; } this.scene.raised(id); play("win"); buzz(90);
        if (oasisDone(this.profile)) this.hud.banner("The oasis is green again!", "Everything is built", "#8ff08a", "عَادَتِ الْحَيَاةُ إِلَى الْوَاحَة"); else this.hud.banner(n > 1 ? `${b.name}, level ${n}` : `The ${b.name.toLowerCase()} stands!`, b.gives(n), "#ffd35c", b.ar);
      },
    });
  }
  /** A conversation with somebody in the camp. */
  private talk(who: PersonId) {
    if (this.game?.stage) return; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word(""); const t = nextTalk(this.profile, who);
    runTalk(this.screen, this.profile, t, {
      end: gift => { const got = endTalk(this.profile, t, gift, Math.random); store(this.profile); if (got) { this.game?.refresh(); this.party.link?.gear(); if (got.up) play("level"); } return got; },
      close: () => { store(this.profile); this.closeModal(); this.scene.village(); if (this.busy) return; if (who === "smith" || who === "trader" || who === "cook") this.openPanel(who); else { this.controls.active = false; this.panels.visit(who); } },
    });
  }
  /** The pay for a quest: first say a word. */
  private quest(at: number) {
    this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); const back = (paid: boolean) => { store(this.profile); this.closeModal(); this.openPanel("tasks"); if (paid) this.panels.pay(at); };
    runLesson(this.screen, this.profile, { title: "Take your pay", lead: "Say the word, and the pay is yours.", words: sealWords(this.profile, 1, Math.random), aloud: true, later: () => back(false), done: () => back(true) });
  }
  /** Something better was found: it can be put on without opening the bag. */
  private offer(i: Item) {
    const gain = gainOf(this.profile, i); if (!gain) return;
    this.hud.offer({ html: `<img src="${itemUrl(i)}" alt=""><span><b>${esc(nameOf(i))}</b><em>▲ ${gain} more power</em></span><strong>Wear</strong>`, color: rarityColor(i.rarity), gain, still: () => !this.over && this.profile.bag.includes(i) && gainOf(this.profile, i) > 0, take: () => { const ok = wearItem(this.profile, i); play(ok ? "wear" : "no"); if (ok) this.panels.onChange(); } });
  }
  private closeModal() { stopListening(); this.screen.innerHTML = ""; this.modal = false; this.controls.active = true; }
  /** A sealed find: right words in a row open it, and then it is shown properly. */
  private openFind(i: Item) {
    this.panels.open = null; this.modal = true; this.controls.active = false; const back = () => { store(this.profile); this.closeModal(); this.openPanel("bag"); this.panels.pick(i); };
    runLesson(this.screen, this.profile, { title: nameOf(i), lead: `${sealOf(i.rarity)} right answers in a row open it.`, words: sealWords(this.profile, sealOf(i.rarity), Math.random), streak: true, later: back, done: () => {
      unseal(this.profile, i, Date.now()); store(this.profile); play(i.rarity === 4 ? "legend" : "epic"); buzz(120); const n = this.profile.treasures.filter(t => t.rarity === i.rarity).length, th = n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
      this.screen.innerHTML = `<section class="modal reveal r${i.rarity}" style="--c:${rarityColor(i.rarity)}"><div class="rays"></div><img src="${itemUrl(i)}" alt=""><p class="rank">${RARITIES[i.rarity]!.name}</p><h2>${esc(nameOf(i))}</h2><p>Your ${n}${th} ${RARITIES[i.rarity]!.name.toLowerCase()} find. About 1 in ${oddsOf(i.rarity).toLocaleString("en")} ordinary finds is one.</p>${gainOf(this.profile, i) ? `<p class="plus">▲ ${gainOf(this.profile, i)} more power than yours</p>` : ""}<div class="row">${gainOf(this.profile, i) ? '<button class="main" id="puton">Wear</button>' : ""}<button ${gainOf(this.profile, i) ? "" : 'class="main"'} id="see">See what it does</button></div></section>`; const on = this.screen.querySelector<HTMLElement>("#puton"); if (on) on.onclick = () => { const ok = wearItem(this.profile, i); play(ok ? "wear" : "no"); if (ok) this.panels.onChange(); store(this.profile); this.closeModal(); this.openPanel("bag"); }; $("#see", this.screen).onclick = back; $("#see", this.screen).focus();
    } });
  }
  /** A friend sent a link: first the name, then in. */
  private accept() { const c = this.pending; if (!c) return; this.pending = null; if (this.party.name) { const fresh = Party.renewed(); this.party.join(c, fresh); if (fresh) this.hud.toast("The game was updated. Back to your party."); else this.openPanel("party"); return; } this.openPanel("party"); const code = this.screen.querySelector<HTMLInputElement>("#pcode"); if (code) code.value = c; this.screen.querySelector<HTMLInputElement>("#pname")?.focus(); }
  /** This is the next floor down the stairs. In a party the server says when a floor is over. */
  private below(to: Stage | null | undefined) { const g = this.game; return !!g && isBelow(g.stage, g instanceof Mirror ? g.over === "finish" : g.finished && !g.lost, to); }
  private go(stage: number | null, twists: TwistId[] = []) {
    const to = stage === null ? null : stageAt(stage)!, deep = !!to?.floor;
    if (to && !this.below(to) && !playsLeft(this.profile, deep ? DEEP_ID : to.id, dayNow())) { this.hud.toast(`You used all ${PLAYS} tries of today ${deep ? "in the endless dungeon" : "on this map"}. Tomorrow you can go again.`, "#ff9d86"); play("no"); return; }
    // alone the words come first before every new map; with friends they come along, once
    if (stage !== null && !deep && this.party.hosting && (this.shared ? this.putOff && this.profile.lesson.length > 0 : mustLearn(this.profile, stage))) { const back = () => { if (this.over) this.showEnd(this.profile.lesson.length); else this.closeModal(); }; this.learn(() => { back(); this.go(stage, twists); }, back); return; }
    if (!this.party.hosting && this.shared) this.hud.toast(`You suggested ${Party.place(stage)}. ${esc(this.party.host)} decides.`);
    if (this.shared) { this.party.link!.send({ k: "go", stage, tier: this.profile.tier, tw: twists }); if (this.panels.open) this.panels.close(); } else void this.enter(stage, null, twists);
  }
  /** The dungeon of the day. Everyone plays it alone. */
  private race() {
    const day = this.daily.day; if (this.shared || this.party.link || this.busy) return; if (!dailyLeft(this.profile, day)) { this.hud.toast("You used all tries of today. Tomorrow there is a new dungeon.", "#ff9d86"); play("no"); return; }
    this.modal = false; void this.enter(null, null, dailyTwists(day), day);
  }
  private wireParty() {
    this.online.looking = () => this.panels.open === "party" && this.party.listing;
    this.online.onNews = text => this.hud.toast(esc(text)); this.online.onFriends = () => store(this.profile); this.online.onInvite = name => p.invite(name); this.online.mates = () => ({ names: p.members.map(m => m.name), full: p.members.length >= PARTY.max });
    this.online.onChange = () => {
      this.hud.online = this.online.count; if (this.panels.open !== "party") return;
      // only these parts are written anew, so that a code that is being typed stays
      const list = this.screen.querySelector("[data-list]"), tab = this.screen.querySelector("[data-side=online]"); if (list) list.innerHTML = this.online.list(); if (tab) tab.textContent = `Online${this.online.count ? ` (${this.online.count})` : ""}`;
    };
    const p = this.party; this.hud.onAgree = () => p.agree(); p.onNews = (text, good) => this.hud.toast(esc(text), good ? "#8ff08a" : "");
    // the server is newer than this page: load it again and come back to the same party
    p.onOld = () => { this.busy = true; this.controls.active = false; this.controls.release(); this.shared?.reclaim(); store(this.profile); const to = p.url; void account.flush().finally(() => location.replace(to)); };
    this.hud.onWait = () => p.link?.send({ k: "wait" });
    p.onChange = () => { if (this.game) this.hud.trouble(this.shared && p.link?.state === "again" ? "Connection lost. Trying again…" : ""); if (this.hud.canParty !== (p.ready || !!p.link)) { this.hud.canParty = p.ready || !!p.link; if (this.game) this.hud.show(this.game); } if (this.panels.open === "party" && !(document.activeElement instanceof HTMLInputElement && !p.link)) this.panels.paint(); };
    p.onMap = m => void this.arrive(m); p.onEnd = async why => { this.plan = null; p.listing = false; this.waiting = null; while (this.busy) await new Promise(r => setTimeout(r, 50)); if (this.shared && !p.link) { this.modal = false; void this.enter(null).then(() => { if (why) { this.openPanel("party"); this.hud.toast(esc(why)); } }); } };
    p.onMessage = m => {
      if (m.k === "travel") this.plan = { m, at: performance.now() }; if (m.k === "stay") this.plan = null; const g = this.shared; if (m.k === "s") { if (this.waiting) this.late.push(m); else if (g) { g.lag = p.link!.lag; g.take(m.s, m.o); } } if (!g) return;
      if (m.k === "party") { const was = this.hosted; this.hosted = p.hosting; g.members(m.members); if (was !== this.hosted) { this.road(); if (this.panels.open === "travel" || this.panels.open === "deep") this.panels.paint(); if (this.over && this.screen.querySelector(".end")) this.showEnd(this.profile.lesson.length); } }
      if (m.k === "travel" || m.k === "wish") this.road(); if (m.k === "wish") { if (p.hosting) { play("open"); if (this.panels.open === "travel" || this.panels.open === "deep") this.panels.paint(); } else if (m.by !== p.id) this.hud.toast(`${esc(p.nameOf(m.by))} suggests ${Party.place(m.stage, m.stars)}`); }
      if (m.k === "stay") { this.hud.road(""); if (this.screen.querySelector(".stairs")) this.showEnd(0); if (this.panels.open === "travel" || this.panels.open === "deep") this.panels.paint(); if (m.by !== p.id) this.hud.toast(`${esc(p.nameOf(m.by))} stays here for now`); }
    };
  }
  /** The line about the journey: where the party goes and when, or what a friend suggests. */
  private plan: { m: Extract<ToClient, { k: "travel" }>; at: number } | null = null; private hosted = true; private wishOff = 0;
  private road() {
    const p = this.party, x = this.plan, w = p.wish; clearTimeout(this.wishOff); if (!this.shared) return;
    const note = this.screen.querySelector<HTMLElement>("#waits"); if (note) note.hidden = true;
    // on the stairs the window itself says whom it waits for
    if (x && this.below(stageAt(x.m.stage ?? -1))) { const w = x.m.wait; this.hud.road(""); if (note) { note.hidden = false; note.textContent = !w.length ? "Going down…" : w.includes(p.id) ? "Choose one thing: your friends are ready" : `Waiting for ${w.map(id => p.nameOf(id)).join(", ")} to choose`; } return; }
    if (x) { const m = x.m, left = Math.max(0, m.left - (performance.now() - x.at) / 1000); this.hud.road(`${m.by === p.id ? "You chose" : `${p.nameOf(m.by)} chose`} ${Party.place(m.stage, m.stars)}. Leaving in`, left, p.hosting); return; }
    const left = w ? w.until - Date.now() : 0; if (!w || left <= 0 || !p.hosting || w.by === p.id) { this.hud.road(""); return; }
    this.hud.road(`${p.nameOf(w.by)} suggests ${Party.place(w.stage, w.stars)}`, -1, true, true); this.wishOff = window.setTimeout(() => this.road(), left);
  }
  /** The party goes to another map, or this player just came in. What happens during loading is kept. */
  private waiting: Extract<ToClient, { k: "map" }> | null = null; private late: Extract<ToClient, { k: "s" }>[] = [];
  private async arrive(m: Extract<ToClient, { k: "map" }>) {
    this.waiting = m; this.late = []; this.plan = null; if (this.busy) { while (this.busy) await new Promise(r => setTimeout(r, 50)); if (this.waiting !== m) return; }
    const old = this.shared; if (old && old.run === m.run && m.back) { await this.resume(m, old); return; }
    const party = this.panels.open === "party"; await this.enter(m.stage, m); if (party && !this.modal && this.shared) this.openPanel("party");
  }
  /** The connection was gone for a moment: the same journey goes on, without a loading screen and with every window still open. */
  private async resume(m: Extract<ToClient, { k: "map" }>, old: Mirror) {
    const link = this.party.link; if (!link) return; this.busy = true;
    const g = new Mirror(m, this.party.id, this.profile, x => link.send(x)); g.members(this.party.members); g.giving = old.giving.splice(0); g.me.gold = old.me.gold; g.me.found = old.me.found;
    // the map ended in the meantime: it counts all the same
    if (m.over && !old.over) g.settle(m.over);
    await this.scene.show(g); this.game = g; this.hud.show(g, true); this.left = 0; for (const x of this.late) g.take(x.s, x.o); g.members(this.party.members); if (this.waiting === m) this.waiting = null; this.late = []; this.busy = false;
    // a chest asks again when the connection is back
    if (this.screen.querySelector(".together") && !g.hero.dead) this.closeModal(); if (this.panels.open || this.modal) this.controls.active = false; link.gear(); this.hosted = this.party.hosting; this.road();
  }
  /** Only in the private test version (tools/build-page.mjs <folder> --test): the live game is built without it. */
  private test: TestTools | null = null;
  /** Goes to a map, or to the camp. */
  async enter(stage: number | null, shared: Extract<ToClient, { k: "map" }> | null = null, twists: TwistId[] = [], day = 0) {
    if (this.busy) return; this.busy = true; this.film?.cut(); this.controls.active = false; this.controls.release(); stopListening(); store(this.profile); this.learning = false;
    const s = day ? this.daily.stage(day) : stage === null ? null : stageAt(stage)!, act = ACTS[s?.act ?? 0]!, began = performance.now();
    this.panels.open = null; this.modal = true; this.screen.innerHTML = `<section class="travelling${s?.floor ? " belowground" : ""}" style="background-image:url('${artUrl(`sky${act.sky}`)}')"><p>${s ? `${s.floor ? DEEP.name : act.name} · <bdi lang="ar">${s.floor ? DEEP.ar : act.ar}</bdi>` : ""}</p><h2>${s ? s.name : "Camp"}</h2><p class="arabic" lang="ar">${s ? s.ar : "الْمُخَيَّم"}</p><p>${s ? GOAL_TEXT[s.goal] : "Rest, improve your equipment and choose a road"}</p></section>`;
    await new Promise(r => setTimeout(r, 30));
    const link = this.party.link, was = this.game, down = shared ? shared.down && !!was?.stage?.floor : goesDown(was, s); let game: Game;
    if (shared && link) { const g = (game = new Mirror(shared, this.party.id, this.profile, m => link.send(m))); g.members(this.party.members); if (was instanceof Mirror) g.giving = was.giving.splice(0); } else { was?.reclaim(); const luck = Math.floor(Math.random() * 1e6); game = day ? new Game(s, this.profile, 0, dailySeed(day), false, undefined, twists, luck) : new Game(s, this.profile, this.profile.tier, s ? luck : 1, false, undefined, twists); if (down) comeAlong(was!, game); }
    // a try counts when the map begins; whoever comes back to a map that goes on does not pay twice
    if (s && (!shared || (shared.s.t < 2 && !shared.again && !shared.down))) { if (day) countDaily(this.profile, day); else if (!down) countPlay(this.profile, s.floor ? DEEP_ID : s.id, dayNow()); store(this.profile); }
    if (s && guestsOf(guestLevel(s)).some(q => q.id === "greentomato")) readyVoices(Object.keys(VOICES).filter(v => game.shared || v.endsWith("self"))); await this.scene.show(game); this.game = game; this.hud.joined = 0; this.lesson = s && !s.floor ? lessonOf(this.profile) : []; this.slow = 0; this.hud.show(game); this.over = false; this.brought = { ...this.profile.goods }; { const h = heroOf(this.profile); if (!down || !this.dive || this.began.hero !== h.id) { this.loot = []; this.began = { hero: h.id, level: h.level, xp: h.xp }; this.dive = s?.floor ? { start: s.floor, best: deepest(this.profile), time: 0, raiders: 0, gold: 0, found: 0 } : null; } } this.left = 0; this.hold = 0;
    await new Promise(r => setTimeout(r, Math.max(0, 900 - (performance.now() - began))));
    if (game instanceof Mirror) { for (const x of this.late) game.take(x.s, x.o); game.members(this.party.members); } if (this.waiting === shared) this.waiting = null; this.late = []; this.hosted = this.party.hosting;
    if (game instanceof Mirror) { this.road(); if (game.over) this.stale = !shared!.back || recall("ended") === String(game.run); if (this.stale === false && game.over) game.settle(game.over); if (shared!.again && shared!.back && shared!.s.t < 30) this.hud.toast("The game was updated. This map begins again and costs no try."); }
    this.screen.innerHTML = ""; this.modal = false; this.busy = false; this.controls.active = true;
    const begin = () => { if (s) { this.hud.banner(s.name, game.stars && !day ? `${GOAL_TEXT[s.goal]} · challenge ${"★".repeat(game.stars)}` : GOAL_TEXT[s.goal], "", s.ar); if (s.index === 0 && !this.profile.cleared[s.id]) this.teach(); } else if (!Object.keys(this.profile.cleared).length) this.hud.toast("Walk to the gate to travel"); if (!s) { const fresh = welcome(this.profile); if (fresh.length) { const x = fresh.map(plotById); this.hud.banner(x.length > 1 ? "New people in your camp!" : `A ${x[0]!.who.toLowerCase()} came to live here!`, `${x.map(p => p.who).join(", ")}: look for the yellow sign`, "", x.map(p => p.whoAr).join("، ")); play("win"); store(this.profile); } else if (!oasisSize(this.profile) && anyToRaise(this.profile)) this.hud.banner("The dry oasis", "Follow the road south of the camp: you can build there now", "", "الْوَاحَة"); } };
    const due = s ? dueScenes(this.profile, s.index, "before") : []; const words = !!shared && !!s && !s.floor && shared.s.t < 2 && !shared.over && this.profile.lesson.length > 0, start = () => { if (words) this.learnHere(game, begin); else begin(); };
    if (!due.length) { start(); return; }
    // the story comes first; friends are not held up, and whoever watches is safe
    if (game.shared) link?.send({ k: "story", on: true }); void this.watch(due, game.shared && this.party.members.length > 1 ? "Your friends go on. You are safe." : "").then(on => { /* the words that came along keep the player safe a little longer */ if (game.shared && !(on && words)) link?.send({ k: "story", on: false }); if (on && this.game === game && !this.busy) start(); });
  }
  /** The scene on the screen. */
  private film: Film | null = null;
  /** Plays scenes of the story one after the other. False when something else took the screen. */
  private async watch(list: StoryScene[], note = ""): Promise<boolean> {
    // a journey from before there were levels: asked once, but never while friends go on
    if (this.profile.arabic === null && !this.shared) { this.panels.open = null; this.controls.active = false; this.controls.release(); await this.askArabic(); this.modal = true; }
    for (const s of list) {
      this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word(""); const f = (this.film = new Film(this.screen, s, { look: dressed(heroOf(this.profile)), profile: this.profile, shake: this.profile.shake, note })), how = await f.over;
      for (const x of how === "skip" ? list : [s]) sawScene(this.profile, x.id); store(this.profile); if (this.film === f) this.film = null; if (how === "cut") return false; if (how === "skip") break;
    }
    this.closeModal(); if (this.over) this.controls.active = false; return true;
  }
  private teach() { const touch = isTouch(), key = (id: ActionId) => this.controls.name(id), tips: [number, string][] = [[3200, touch ? "Slide your left thumb to walk. Hold the big button to attack." : this.profile.controls === "click" ? `Right-click to walk. Click a raider to attack it. ${key("skill0")} uses your skill.` : `${key("up")} ${key("left")} ${key("down")} ${key("right")} to walk. Hold the left mouse button to attack. ${key("skill0")} uses your skill.`], [10500, touch ? "Red shapes on the ground will hurt. Tap the green arrow to roll out of them." : `Red shapes on the ground will hurt. Press ${key("dodge")} to dodge.`], [18000, touch ? "Low on health? Tap the flask." : `Low on health? Press ${key("potion")} for a potion.`], [26000, touch ? "Skills and dodging use stamina, the green bar at the top. The green flask fills it." : `Skills and dodging use stamina. ${key("supply0")} drinks a stamina potion.`], ...(touch ? [] : [[34000, `${key("bag")} opens your bag and ${key("area")} the map. The menu shows all keys, and you can change them.`] as [number, string]])], g = this.game; for (const [t, text] of tips) setTimeout(() => { if (this.game === g) this.hud.toast(text); }, t); }
  private toggle(id: Parameters<Panels["show"]>[0]) { if (this.panels.open === id) this.panels.close(); else this.openPanel(id); }
  private openPanel(id: Parameters<Panels["show"]>[0]) { if (this.modal || this.over || this.busy) return; this.controls.active = false; this.controls.release(); this.panels.show(id); }
  private use() { if (this.modal || this.panels.open || !this.game) return; this.game.use(); }

  /** The controls are only read when the game takes a step: a fast screen draws pictures without one, and a tap must not get lost there. */
  private frame(now: number) {
    requestAnimationFrame(t => this.frame(t));
    const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000 || 0)), g = this.game; this.last = now; showHeroes(this.root, now / 1000);
    this.online.show(this.root, !!g && !this.busy && !this.modal && !this.over && !this.film, !!g?.stage, code => { if (this.panels.open) this.panels.close(); this.party.join(code); });
    if (!g || this.busy || (this.film && !this.shared)) return;
    if (import.meta.env.VITE_TEST) this.test?.before(g);
    const m0 = this.shared;
    if (m0) {
      // friends never wait: with a window open the hero stands still and the game goes on
      this.left += dt; const idle = !!this.panels.open || this.modal || this.over, input = idle || this.left < STEP || this.party.link?.state !== "open" ? noInput() : this.controls.read(this.scene); if (idle) m0.order = null;
      while (this.left >= STEP) { this.left -= STEP; m0.step(STEP, input); input.dodge = input.potion = false; input.unit = input.supply = input.load = -1; if (input.skill >= 0 && !this.controls.holding) input.skill = -1; } if (m0.over && !this.over) this.end(m0.over === "finish", m0);
    } else if (!this.panels.open && !this.modal && !this.over) {
      if (this.hold > 0) this.hold -= dt; else { this.left += this.slow > 0 ? dt * 0.3 : dt; this.slow -= dt; const input = this.left < STEP ? noInput() : this.controls.read(this.scene); while (this.left >= STEP) { this.left -= STEP; g.step(STEP, input); input.dodge = input.potion = false; input.unit = input.supply = input.load = -1; } }
    }
    const m = this.controls.mouse, r = m.used ? this.root.getBoundingClientRect() : null; this.scene.mouse = r && this.controls.active ? { x: m.x - r.left, y: m.y - r.top } : null;
    this.handle(g); this.scene.covered = this.hud.covered; this.scene.render(dt); this.root.classList.toggle("aim", this.scene.overFoe); this.root.classList.toggle("sight", this.controls.mode === "keys" && !!g.stage); this.hud.update(dt);
    if ((this.saveWait -= dt) < 0) { this.saveWait = 10; store(this.profile); }
  }
  private handle(g: Game) {
    const events = g.events, now = performance.now(); g.events = [];
    for (const e of events) { const done = this.profile.bounties.filter(bountyDone).length; track(this.profile, e, g.stage?.id ?? null, g.me.id); if (this.profile.bounties.filter(bountyDone).length > done) { this.hud.toast("Work done! Get your pay at the notice board", "#8fd66f"); play("win"); } if (e.k === "ability" && g.foes.some(f => f.boss && f.id === e.foe)) this.hud.act(e.name); const stop = this.scene.react(e); if (g.shared && e.p !== g.me.id && !["goal", "wave", "boss", "gate", "answers", "count", "down", "up", "finish", "dead", "found", "took", "called", "told", "lure", "held", "shout", "ail"].includes(e.k)) { if (e.k === "defeat") { this.sound(e); if (e.big) this.tell(e, g); } continue; } if (stop > 0.05 || (stop && now - this.lastStop > 180)) { this.hold = Math.max(this.hold, stop); this.lastStop = now; } this.sound(e); this.tell(e, g); }
  }
  private sound(e: GameEvent) {
    const g = this.game;
    const s: Partial<Record<GameEvent["k"], Sound>> = { hurt: "hurt", defeat: "squash", ground: "slam", gold: "coin", dodge: "dodge", potion: "potion", level: "level", goal: "win", finish: "win", dead: "dead", boss: "roar", chain: "chain", blocked: "crit", ready: "rare", big: "slam", guard: "crit", ability: "skill", good: "pick", unit: "level", perfect: "rare", wave: "roar", ambush: "roar", burst: "slam", herb: "pick", supply: "pick", tired: "no", gadget: "rare", fled: "no" };
    if (e.k === "lure") { const n = ({ ask: "roar", wrong: "roar", fall: "fell", not: "no", out: "slam" } as Partial<Record<typeof e.what, Sound>>)[e.what]; if (n) play(n); return; } if (e.k === "told") { play(e.right ? "win" : "no"); return; }
    if (e.k === "tool") play(TOOL_SOUND[e.id] ?? "skill"); else if (e.k === "hit") play(e.crit ? "crit" : "hit"); else if (e.k === "cast") play(e.skill.cost ? "skill" : e.skill.shape === "shots" ? "arrow" : ["great", "maul", "axe", "flail", "pick", "ram", "greatbow", "forge", "pillar"].includes(g?.arm.id ?? "") ? "heavy" : e.skill.shape === "line" ? "thrust" : "swing"); else if (e.k === "open") play(e.type === "jar" ? "jar" : e.type === "pile" ? "wood" : "open"); else if (e.k === "drop") { if (e.rarity >= 2) play(e.rarity === 4 ? "legend" : e.rarity === 3 ? "epic" : "rare"); } else if (e.k === "loot") play("pick"); else if (s[e.k]) play(s[e.k]!);
  }
  private tell(e: GameEvent, g: Game) {
    if (e.k === "word" || e.k === "lesson") this.film?.cut();
    switch (e.k) {
      case "loot": if (e.gift) { this.hud.toast(`<img src="${itemUrl(e.item)}" alt=""><span style="color:${rarityColor(e.item.rarity)}">${esc(nameOf(e.item))}</span> · level ${e.item.level} · in your bag`, rarityColor(e.item.rarity)); store(this.profile); break; } this.loot.push(findOf(e.item)); if (e.where === "bag") this.offer(e.item); this.hud.toast(`<img src="${itemUrl(e.item)}" alt=""><span style="color:${rarityColor(e.item.rarity)}">${esc(nameOf(e.item))}</span> · level ${e.item.level}${e.where === "scrap" ? (this.profile.bag.length >= this.profile.bagSize ? " (bag full, scrapped)" : ` ${T("(scrapped)")}`) : this.profile.bag.length > this.profile.bagSize ? " (kept, but your bag is full)" : ""}${e.fresh ? " · new look" : ""}`, rarityColor(e.item.rarity)); if (e.item.rarity === 4) buzz(60); break;
      case "sign": { const w = this.lesson[e.n % this.lesson.length]; if (!w) break; meet(this.profile, w); this.hud.word(wordCard(w)); speak(w.ar); break; }
      case "drop": if (e.rarity >= 3) { this.slow = e.rarity === 4 ? 1.4 : 0.7; buzz(e.rarity === 4 ? 200 : 90); this.hud.great(e.rarity === 4 ? "legend" : "epic", e.rarity === 4 ? "Legendary!" : "Epic!", e.rarity === 4 ? `Only about 1 in ${oddsOf(4).toLocaleString("en")} finds is one. Open it in your bag.` : "A sealed find. Open it with words in your bag.", rarityColor(e.rarity)); } break;
      case "defeat": { const b = BOSSES[e.art]; if (!b || !e.big) break; if (!g.shared) this.slow = 1.1; buzz(160); play("fell"); this.hud.great("fell", b.name, "Leader beaten!", "#ffd35c", b.ar); break; }
      case "found": if (e.p !== g.me.id) { this.hud.toast(`${esc(g.playerOf(e.p!)?.name ?? "A friend")} found a ${T(e.rarity === 4 ? "legendary" : "epic")} item!`, rarityColor(e.rarity)); if (e.rarity === 4) play("legend"); } break;
      case "unit": { const u = unitById(e.id)!; this.hud.joined++; this.hud.toast(`${pictureOf(u.art, 34)}<span>${u.name} joins you</span>`, "#8fd66f"); buzz(40); break; }
      case "gadget": { const x = GADGET[e.id], lv = gadgetLevel(this.profile, e.id), first = this.profile.gadgets[e.id] === 1; this.hud.banner(first ? `${x.name}!` : `${x.name}, level ${lv}`, first ? (heroOf(this.profile).tools.includes(e.id) ? "A new gadget. It is on the square button now." : "A new gadget. In the camp you can take it along instead of the other one.") : "You found this gadget again", "#ffd35c", x.ar); buzz(90); break; }
      case "fled": this.hud.toast("The runaway got away with the sack", "#ff9d86"); break; case "stars": this.hud.toast(`Challenge beaten with ${e.n} ★`, "#ffd35c"); break;
      case "ail": {
        const a = AILS.find(a => a.id === e.what)!, h = g.hero, who = g.playerOf(e.p!); const mine = e.p === undefined || e.p === g.me.id, voice = voiceOf(a.id, mine), ar = VOICES[voice], spoken = `<bdi lang="ar" class="arabic">${ar}</bdi> `;
        if (mine) { this.hud.toast(`${spoken}${a.means} ${a.self}`, a.color); void sayLine(voice, true); buzz(60); play("no"); }
        // a friend who is near enough to be helped
        else if (who && !h.dead && Math.hypot(e.x - h.x, e.y - h.y) < 16) { this.hud.toast(`${spoken}${esc(who.name || "A friend")} ${a.friend}`, a.color); void sayLine(voice, false); } break;
      }
      case "say": this.hud.toast(esc(e.text)); break; case "supply": this.hud.toast(`+1 ${SUPPLY[e.id].name} · <bdi lang="ar">${SUPPLY[e.id].ar}</bdi>`, SUPPLY[e.id].color); break; case "arrow": if (!e.left) this.hud.toast(`That was the last of your ${ARROW[e.id].name.toLowerCase()}`, ARROW[e.id].color); break; case "ambush": this.hud.toast("Ambush!", "#ff9d86"); buzz(80); break; case "level": this.hud.great("level", `Level ${e.level}`, usesArrows(g.kind.id) && ARROWS.some(a => a.level === e.level) ? `The smith can make ${ARROWS.find(a => a.level === e.level)!.name.toLowerCase()} for you now` : "You have a point for your skills", "#ffd35c", "مُسْتَوًى جَدِيد"); break; case "goal": this.hud.banner("Done!", "The gate is open. Follow the yellow arrow.", "", "أَحْسَنْتَ!"); break;
      case "wave": this.hud.banner(`Wave ${e.n} of 5`, "", "", ["وَاحِد", "اِثْنَان", "ثَلَاثَة", "أَرْبَعَة", "خَمْسَة"][e.n - 1]); break; case "boss": this.hud.banner(e.name, g.foes.find(f => f.boss)?.boss?.hint ?? "", "", g.foes.find(f => f.boss)?.def.ar, 1, "leader"); break; case "hurt": buzz(20); $("#hud", this.root).classList.remove("hurt"); void this.root.offsetWidth; $("#hud", this.root).classList.add("hurt"); break;
      case "down": if (e.p === g.me.id) this.hud.banner("Knocked out", "A friend next to you helps you up", "", "", 3); else this.hud.toast(`${esc(g.playerOf(e.p!)?.name ?? "A friend")} is down: stand close to help`, "#ff9d86"); break;
      case "up": this.hud.toast(e.p === g.me.id ? "You are up again" : `${esc(g.playerOf(e.p!)?.name ?? "A friend")} is up again`, "#8ff08a"); break;
      case "gate": this.hud.banner("To the gate!", `Everyone leaves in ${e.left} seconds, or as soon as all are there`, "", "", 3); break;
      case "called": if (e.p === undefined || e.p === g.me.id) { this.hud.says(""); this.hud.toast(`<bdi lang="ar" class="arabic">${CALL.ar}</bdi> Your companions come!`, "#ffd35c"); play("win"); } break;
      case "took": if (e.by === g.me.id) this.hud.toast(`${esc(g.playerOf(e.p!)?.name ?? "A friend")} picked up your ${esc(nameOf(e.item))}`, "#8ff08a"); break;
      case "learn": { const w = wordOf(e.ar); if (w) { answered(this.profile, w, true); store(this.profile); } break; }
      case "told": if (!e.right) { this.hud.lure.slip(e.n); if (e.p === undefined || e.p === g.me.id) buzz(90); } break; case "lure": if (e.what === "ask") speak(e.text); else if (e.what === "wrong" || e.what === "not") { speak(e.text); if (e.what === "not") this.hud.toast("That was another pit. He is stronger now!", "#ff9d86"); } else if (e.what === "fall") { this.slow = g.shared ? 0 : 0.5; buzz(140); } break;
      case "place": if (isBuilding(e.type)) { if (!this.modal && !this.over && !this.busy) { this.controls.active = false; this.controls.release(); this.panels.toOasis(e.type); } break; } if (e.type === "farm" || e.type === "wood" || e.type === "school" || e.type === "stable") { if (!this.modal && !this.over && !this.busy) { this.controls.active = false; this.controls.release(); this.panels.visit(e.type); } break; } if (e.type === "merchant") { this.marketAt(g); break; } this.openPanel(e.type === "camp" ? "hero" : (e.type as "smith")); break; case "word": if (e.left) this.askBack(e, g); else if (g.shared) this.askWithFriends(e, g); else this.ask(e, g); break; case "answers": this.waitFor(e, g); break; case "count": this.together(e.n); break; case "free": if (this.screen.querySelector(".together:not(.back)")) this.closeModal(); break;
      case "lesson": this.lessonAt(g); break;
      case "passed": this.together(GATE_ANSWERS); this.hud.banner("The gate is open", this.ruled === g ? "You can read the rule again at the top" : "Your friends answered", "", "تَفَضَّلْ!"); play("win"); break;
      case "tell": { const c = clueOf(g.map, (g.stage!.place ?? g.stage!.level) - 1, this.profile.arabic ?? 0, e.part); if (!c) break; const words = picksOf(g.map).flatMap(t => [t.pick.hue, t.pick.mark as string]), calls = [...HUES.map(h => h.id), "big", ...MARKS.map(m => m.id as string), "small"].filter(id => id === "big" || id === "small" || words.includes(id)).map(id => CALLS.findIndex(c => c.id === id)); this.hud.tell({ who: TELLER.name, art: TELLER.art, lines: [[c.ar, c.en]], hide: true, ...(e.part && { calls, note: "<p>Your friends heard another part.</p>" }) }); speak(c.ar); if (e.first && e.p !== undefined) play("open"); break; }
      case "way": { const c = wayOf(g.map, g.stage!.index, this.profile.arabic ?? 0); if (!c) break; this.hud.tell({ who: GUIDE.name, art: GUIDE.art, lines: [[c.ar, c.en]], hide: true, note: "<p>One door leads on, the other to a dead end. Right and left are as you see them on the screen.</p>" }); speak(c.ar); break; }
      case "turned": {
        const s = SIDES[e.side]; if (e.right) { this.hud.untell(GUIDE.name); this.hud.banner("This is the way!", `${s.en[0]!.toUpperCase()}${s.en.slice(1)}: you understood him`, "", s.ar); play("win"); break; } if (e.again) break;
        const c = wayOf(g.map, g.stage!.index, this.profile.arabic ?? 0)!, o = SIDES[e.side === "right" ? "left" : "right"]; play("no"); this.hud.toast(`Not this way: a dead end. This was <bdi lang="ar">${s.ar}</bdi>, ${s.en}`, "#ff9d86"); this.hud.tell({ who: GUIDE.name, art: GUIDE.art, lines: [[c.ar, c.en], [o.ar, o.en], [s.ar, s.en]] }, false); break;
      }
      case "want": { const c = wantOf(g.map, g.stage!.index, this.profile.arabic ?? 0); if (!c) break; this.hud.tell({ who: LOST.name, art: LOST.art, lines: [[c.ar, c.en]], hide: true, note: "<p>What he is looking for lies in a dead end near here.</p>" }); speak(c.ar); break; }
      case "held": this.hud.carries(LOST.name, e.ware); play("pick"); break;
      case "helped": {
        if (e.right) { this.hud.untell(LOST.name); this.hud.banner("He is with you now", e.by === g.me.id || !g.shared ? "He fights beside you for a while" : `He fights beside ${g.playerOf(e.by)?.name ?? "a friend"} for a while`, "#ffd35c", THANKS.ar); speak(THANKS.ar); play("win"); break; }
        const want = g.map.things.find(t => t.type === "lost")!.ware!, c = notThis(wareById(e.ware), wareById(want)); play("no"); speak(c.ar); this.hud.tell({ who: LOST.name, art: LOST.art, lines: [[c.ar, c.en]], hide: true, held: e.ware }); break;
      }
      case "shout": { const text = callText(e.n); if (!text) break; speak(text); if (e.p !== g.me.id) this.hud.hears(TELLER.name, `${esc(g.playerOf(e.p!)?.name ?? "A friend")}: <bdi lang="ar" class="arabic">${text}</bdi> ${pronounce(text)}`); break; }
      case "picked": { const r = picksOf(g.map).find(t => t.pick.right)!, h = hueById(r.pick.hue); this.hud.untell(TELLER.name); if (e.right) this.hud.banner("The right chest!", "You understood him", "#ffd35c", "أَحْسَنْتَ!"); else this.hud.toast(`Not this one. It was the ${h.en} chest: <bdi lang="ar">${h.ar}</bdi>`, "#ff9d86"); play(e.right ? "win" : "no"); break; } case "dead": this.end(false, g); break; case "finish": this.end(true, g); break;
    }
  }
  /** The word chest: a right answer opens the best chest of the map. */
  private ask(e: Extract<GameEvent, { k: "word" }>, g: Game) {
    if (voiceNew()) { this.modal = true; this.controls.active = false; this.controls.release(); voiceReady(this.screen, () => { if (this.game === g) this.ask(e, g); }); return; }
    const q0 = quickQuestion(this.profile, e.word, e.options), q = voiceOn() ? aloud(this.profile, q0) : q0, given = (html: string) => { this.screen.innerHTML = `<section class="modal">${html}</section>`; };
    this.modal = true; this.controls.active = false; this.controls.release(); given(`<h2>Word chest</h2><p>The right answer opens it all the way.</p>${questionView(q)}`);
    wireQuestion(this.screen, q, (right, ar) => {
      play(right ? "win" : "no"); speak(e.word.ar); given(`<h2>${right ? "Right!" : "Not quite"}</h2>${questionView(q, ar)}<button class="main" id="go">${right ? "Open the chest" : "Take the small reward"}</button>`);
      $("#go", this.screen).onclick = () => { this.closeModal(); if (!right) answered(this.profile, e.word, right); g.answer(ar); store(this.profile); }; $("#go", this.screen).focus();
    });
  }
  /** The gatekeeper: he explains a rule and asks about it. With friends the right answers of all count together, and nobody has to stay. */
  private gateRight = 0; /** The map on which this player had a lesson. */ private ruled: Game | null = null;
  /** So many right answers there are at the gatekeeper, from all friends together. */
  private together(n: number) {
    this.gateRight = n; const note = this.screen.querySelector(".keeper.together #still"); if (note) note.textContent = n >= GATE_ANSWERS ? "The gate is open. You can finish here, or walk on with your friends." : `Your right answers count together: ${n} of ${GATE_ANSWERS}`;
  }
  private lessonAt(g: Game) {
    if (this.over || this.game !== g) return; this.ruled = g; const rule = nextRule(this.profile), end = () => { store(this.profile); this.hud.tell({ who: KEEPER.name, art: KEEPER.art, lines: rule.shows.map(s => [s.ar, s.en]), note: `<div class="rule">${ruleText(rule)}</div>` }, false); };
    this.learning = false; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word("");
runKeeper(this.screen, this.profile, { rule, shared: g.shared, left: n => { store(this.profile); g.learn(n); }, done: () => { end(); this.closeModal(); g.learn(0); }, later: () => { if (g.shared) end(); this.closeModal(); g.learn(-1); }, painted: () => this.together(this.gateRight) });
  }
  private markets = new WeakMap<object, Market>();
  /** The merchant on a map. Every player finds goods of their own, and what was agreed stays until the map ends. */
  private marketAt(g: Game) {
    if (this.modal || this.over || this.busy) return; const h = heroOf(this.profile); let m = this.markets.get(g.map); if (!m) this.markets.set(g.map, (m = openMarket(Math.max(1, Math.min(h.level, g.level)), h.id, g.stage!.level, Math.random))); this.panels.market1 = m;
    this.panels.onBargain = d => {
      this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); const back = () => { this.closeModal(); this.openPanel("market"); };
      runMarket(this.screen, this.profile, m, d, { close: back, buy: () => { if (d.sold || !buyItem(this.profile, d.item, costOf(m, d))) return false; d.sold = true; this.panels.onChange(); return true; } });
    }; this.openPanel("market");
  }
  /** With friends every player answers a word for their own share of a chest, and walks on. Nobody waits. */
  private askWithFriends(e: Extract<GameEvent, { k: "word" }>, g: Game) {
    this.learning = false; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word("");
    if (voiceNew()) { voiceReady(this.screen, () => { if (this.game === g && !this.over) this.askWithFriends(e, g); }); return; }
    const q0 = quickQuestion(this.profile, e.word, e.options), q = voiceOn() ? aloud(this.profile, q0) : q0, view = (html: string, button: string) => { this.screen.innerHTML = `<section class="modal lesson together"><h2>Your share of the chest</h2>${html}<div class="row">${button}</div></section>`; };
    view(`<p>One right word, and you walk on. Nobody has to wait.</p>${questionView(q)}`, '<button id="leave">Leave it, for a small share</button>');
    $("#leave", this.screen).onclick = () => { stopListening(); play("click"); this.closeModal(); g.learn(-1); };
    wireQuestion(this.screen, q, (right, ar) => {
      play(right ? "win" : "no"); speak(e.word.ar); answered(this.profile, e.word, right); store(this.profile); if (right) g.answer(ar);
      view(`<p><b>${right ? "Right!" : "Not quite"}</b></p>${questionView(q, ar)}`, `<button class="main" id="go">${right ? "Go on" : "Try another word"}</button>`);
      const b = $<HTMLButtonElement>("#go", this.screen); b.onclick = () => { if (right) { play("click"); this.closeModal(); } else { b.disabled = true; g.answer(ar); } }; b.focus({ preventScroll: true }); if (right) this.soon(b);
    });
  }
  /** With friends a right answer goes on by itself after a moment. */
  private soon(b: HTMLButtonElement) { setTimeout(() => { if (b.isConnected && !b.disabled) b.click(); }, 1100); }
  /** Everyone fell in front of a leader: ten right words for each, counted together, and all stand up again. */
  private askBack(e: Extract<GameEvent, { k: "word" }>, g: Game) {
    // a word that arrives together with standing up comes too late
    if (this.over || this.game !== g || !g.hero.dead) return; this.learning = false; this.panels.open = null; this.modal = true; this.controls.active = false; this.controls.release(); this.hud.word("");
    if (voiceNew()) { voiceReady(this.screen, () => { if (this.game === g && g.hero.dead) this.askBack(e, g); }); return; }
    const all = g.shared ? Math.max(this.pot.all, e.left!) : COMEBACK.words, q0 = quickQuestion(this.profile, e.word, e.options), q = voiceOn() ? aloud(this.profile, q0) : q0, enemy = esc(g.foes.find(f => f.boss)?.name ?? T("leader"));
    const show = (html: string, good: number, button = "") => {
      this.screen.innerHTML = `<section class="modal lesson together back"><h2>${g.shared ? "Everyone is down" : "Knocked out"}</h2><p>${g.shared ? `Your right words count together. With enough of them you all stand up again. The ${enemy} does not heal.` : `${all} right words, and you stand up again. The ${enemy} does not heal.`}</p>${g.shared ? '<div class="pot"><i class="bar"><u></u></i><b></b></div>' : `<div class="dots" role="img" aria-label="${good} of ${all}">${Array.from({ length: all }, (_, i) => `<i class="${i < good ? "on" : ""}"></i>`).join("")}</div>`}${html}<div class="row">${button}<button id="stop">${g.shared ? (this.party.hosting ? "Take everyone to camp" : "Suggest going to camp") : "Give up"}</button></div></section>`;
      $("#stop", this.screen).onclick = () => { stopListening(); play("click"); if (g.shared) { this.go(null); ($("#stop", this.screen) as HTMLButtonElement).disabled = true; } else { this.closeModal(); g.giveUp(); } }; this.fillPot();
    };
    show(questionView(q), all - e.left!);
    wireQuestion(this.screen, q, (right, ar) => {
      const good = all - e.left! + (right ? 1 : 0); play(right ? "win" : "no"); speak(e.word.ar); if (g.shared || !right) answered(this.profile, e.word, right); store(this.profile);
      if (!g.shared && good >= all) { show(questionView(q, ar), good); g.answer(ar); return; }
      show(questionView(q, ar), good, `<button class="main" id="go">${right ? "Next word" : "Try another word"}</button>`); const b = $<HTMLButtonElement>("#go", this.screen); b.onclick = () => { b.disabled = true; g.answer(ar); }; b.focus(); if (right && g.shared) this.soon(b);
    });
  }
  /** Right words of all friends together, in front of a leader. */
  private pot = { have: 0, all: 0 };
  private fillPot() { const box = this.screen.querySelector<HTMLElement>(".back .pot"); if (!box) return; const { have, all } = this.pot; $("b", box).textContent = `${have} of ${all}`; $("u", box).style.width = `${(100 * have) / Math.max(1, all)}%`; }
  /** Nobody left who can answer, or enough right words: the window closes. */
  private waitFor(e: Extract<GameEvent, { k: "answers" }>, g: Game) {
    this.pot = e; const box = this.screen.querySelector<HTMLElement>(".back"); if (!box) return; if (!e.left.length) { this.closeModal(); return; }
    this.fillPot(); if (!e.left.includes(g.me.id)) box.querySelectorAll<HTMLButtonElement>("button:not([data-say],#stop)").forEach(b => (b.disabled = true));
  }
  /** How a race went: the time, and the place in the list as soon as the server has answered. */
  private rank(day: number, ms: number, record: boolean) { const place = this.daily.place(day), best = dailyOf(this.profile, day).best; return `<b>${clock(ms, true)}</b>${record ? ", your best time" : `. Your best is ${clock(best, true)}`}.${place ? ` ${place}.` : this.daily.unsent(day) ? " It goes on the list when the server can be reached." : ""}`; }
  private end(won: boolean, g: Game) {
    if (this.over) return; const stale = this.stale; this.stale = false; if (g instanceof Mirror) remember("ended", String(g.run)); this.film?.cut(); this.over = true; this.controls.active = false; this.controls.release(); store(this.profile); buzz(80);
    if (g.stage!.floor) { this.floorOver(won, g); return; }
    const s = g.stage!, day = s.daily ?? 0, ms = Math.round(g.time * 1000), record = !!day && won && dailyOf(this.profile, day).best === ms, tries = day ? (day === this.daily.day ? dailyLeft(this.profile, day) : 0) : playsLeft(this.profile, s.id, dayNow()), next = STAGES[s.index + 1], good = new Set(betterFinds(this.profile, this.loot.map(l => l.uid)).map(x => x.item.uid)), best = [...this.loot].sort((a, b) => b.rarity - a.rarity || Number(good.has(b.uid)) - Number(good.has(a.uid)) || b.level - a.level).slice(0, 8), was = this.began.hero === heroOf(this.profile).id ? this.began : { ...heroOf(this.profile) }, words = won && stale ? this.profile.lesson.length : won ? (setLesson(this.profile, this.lesson, Math.random), store(this.profile), this.profile.lesson.length) : 0, time = `${Math.floor(g.time / 60)}:${String(Math.floor(g.time % 60)).padStart(2, "0")}`, last = !next && won && !day, found = goodsText(this.profile, this.brought), gifts = won && !stale ? oasisGives(this.profile) : null, back = won && !stale ? passMap(this.profile) : 0; if (won) store(this.profile); if (day && won) void this.daily.send(day, ms).then(() => { const e = this.screen.querySelector("#rank"); if (e) e.innerHTML = this.rank(day, ms, record); });
    const worst = Math.max(0, ...Object.values(heroOf(this.profile).worn).map(i => i.wear ?? 0)), show = (words: number, first = false) => { const from = 0.9 + 0.4 * (heroOf(this.profile).level - was.level), better = new Set(betterFinds(this.profile, this.loot.map(l => l.uid)).map(x => x.item.uid));
      if (this.gone(g) || this.busy) return; /* with friends the words can come along */ const later = !!this.shared && !(this.party.hosting && this.putOff), ask = this.shared && !this.party.hosting ? T("Suggest: ") : ""; this.modal = true; this.hud.word("");
      this.screen.innerHTML = `<section class="modal end ${won ? "won" : ""}"><h2>${last ? "The road is open again" : won ? (day ? `${s.name} beaten` : "Map cleared") : "Knocked out"}</h2><p>${last ? "You beat the whole story. A harder journey with better loot is now open in the travel menu." : won ? (day ? `<span id="rank">${this.rank(day, ms, record)}</span>` : s.name) : g.shared ? "Everyone was down. You keep everything you found." : day ? "You keep everything you found. Only a win counts for the list." : `You keep everything you found. Your next try starts with ${Math.min(BALANCE.mercyPotions, this.profile.fell?.n ?? 1)} more ${(this.profile.fell?.n ?? 1) > 1 ? "potions" : "potion"}.`}</p><div class="halves"><div>${xpView(was, heroOf(this.profile))}<dl class="stats" style="--d:.45s"><div><dt>Time</dt><dd>${time}</dd></div><div><dt>Raiders</dt><dd>${g.defeated}</dd></div><div><dt>Gold</dt><dd>${g.gold}</dd></div><div><dt>Finds</dt><dd>${g.found}</dd></div></dl>${g.stars && won && !day ? `<p class="note">Challenge beaten: ${"★".repeat(g.stars)}</p>` : ""}${won && next && tooLow(this.profile, next.index) ? `<p class="note">${next.name} needs level ${tooLow(this.profile, next.index)}; you are level ${heroOf(this.profile).level}. Older maps and the notice board help.</p>` : ""}${worst >= 70 ? `<p class="note bad">Your equipment is badly worn. Let the smith repair it.</p>` : ""}</div><div>${findsView(best, better, from)}<div class="offer" style="--d:${(from + best.length * 0.14).toFixed(2)}s" hidden></div></div></div>${found ? `<p class="note">For the oasis: ${found}</p>` : ""}${gifts && (gifts.gold || gifts.water || gifts.dates || gifts.xp) ? `<p class="note">From the oasis: ${[gifts.xp ? `<span class="price">${gifts.xp.toLocaleString("en")} XP (fresh bread)</span>` : "", gifts.gold || gifts.water ? price({ gold: gifts.gold, water: gifts.water }) : "", gifts.dates ? "dates of strength" : ""].filter(Boolean).join(T(", "))}</p>` : ""}${back ? `<p class="note">${back === 1 ? "A companion is" : `${back} companions are`} back in camp from a mission.</p>` : ""}<div class="row">${words && !later ? `<button class="main" id="learn">Answer ${words} ${words === 1 ? "word" : "words"}</button>` : won && next && tooLow(this.profile, next.index) ? ask ? "" : `<button class="main" id="board">Work for level ${tooLow(this.profile, next.index)}</button>` : won && next ? `<button class="main" id="next" ${playsLeft(this.profile, next.id, dayNow()) ? "" : "disabled"}>${playsLeft(this.profile, next.id, dayNow()) ? `${ask}Next map` : "Next map: tomorrow again"}</button>` : !won || day ? `<button class="main" id="again" ${tries ? "" : "disabled"}>${tries ? `${ask}${won ? "Go faster" : "Try again"} (${tries} left today)` : "No tries left today"}</button>` : ""}${day && won ? '<button id="times">Best times</button>' : ""}${words && later ? `<button id="learn">Answer ${words} ${words === 1 ? "word" : "words"}</button>` : ""}<button id="tocamp">${ask}Go to camp</button></div>${ask ? `<p class="note">${esc(this.party.host)} is the host and chooses where to go.</p>` : ""}</section>`; const box = $(".end", this.screen); wireOffer($(".offer", box), this.profile, this.loot, () => this.panels.onChange()); if (first && !stale) playEnd(box, was, this.profile, best, from);
      const go = (id: string, to: number | null, tw: TwistId[] = []) => { const b = this.screen.querySelector<HTMLElement>(id); if (b) b.onclick = () => { if (this.shared) { this.go(to, tw); this.screen.querySelectorAll<HTMLButtonElement>(".end button").forEach(x => (x.disabled = true)); setTimeout(() => this.screen.querySelectorAll<HTMLButtonElement>(".end button").forEach(x => (x.disabled = false)), 6000); } else { this.modal = false; this.go(to, tw); } }; }; const board = this.screen.querySelector<HTMLElement>("#board"); if (board) board.onclick = () => { if (this.shared) { this.go(null); return; } this.modal = false; void this.enter(null).then(() => this.openPanel("tasks")); }; go("#next", s.index + 1); if (day) { const again = this.screen.querySelector<HTMLElement>("#again"), times = this.screen.querySelector<HTMLElement>("#times"); if (again) again.onclick = () => this.race(); if (times) times.onclick = () => { this.modal = false; void this.enter(null).then(() => this.openPanel("daily")); }; } else go("#again", s.index, g.twists); go("#tocamp", null);
      const learn = this.screen.querySelector<HTMLElement>("#learn"); if (learn) learn.onclick = () => this.learn(() => show(0), () => show(this.profile.lesson.length));
    };
    this.showEnd = show; setTimeout(async () => {
      if (this.learning || this.gone(g) || this.busy) return; const due = won ? dueScenes(this.profile, s.index, "after") : []; if (due.length && !(await this.watch(due))) return;
      show(words, true);
    }, won ? 700 : 1300);
  }
  /** The way down that goes on now, over all its floors. */
  private dive: Dive | null = null;
  /** A floor of the endless dungeon is over: the stairs, or the end of the way down. */
  private floorOver(won: boolean, g: Game) {
    const floor = g.stage!.floor!, d = (this.dive ??= { start: floor, best: 0, time: 0, raiders: 0, gold: 0, found: 0 }), fresh = won && deepest(this.profile) === floor && floor > d.best, stairs: Stairs = { offers: boonsFor(Math.random), pick: null, word: false }; if (won) store(this.profile); if (fresh) void this.panels.deeps.load();
    // finds that lay on the ground come a moment later in a party
    setTimeout(() => { if (this.gone(g) || this.busy) return; d.time += g.time; d.raiders += g.defeated; d.gold += g.gold; d.found += g.found; show(); }, won ? 700 : 1300);
    const free = () => !this.gone(g) && !this.busy, open = () => { this.modal = true; this.controls.active = false; this.hud.word(""); };
    const take = (id: Stairs["offers"][number]) => { stairs.pick = id; (this.shared ?? g).pick(id); };
    const show = () => {
      if (!free()) return; if (!won) { this.diveOver(false, g, floor - 1); return; } open(); const me = (this.shared ?? g).me;
      showStairs(this.screen, { floor, fresh, stairs, have: stairs.pick ? withBoon(me.boons, stairs.pick) : me.boons, host: this.shared && !this.party.hosting ? esc(this.party.host) : "", choose: id => { take(id); show(); },
        word: () => { const back = () => { store(this.profile); show(); }; runLesson(this.screen, this.profile, { title: "One word", lead: "Answer it, and the last thing is yours too.", words: sealWords(this.profile, 1, Math.random), later: back, done: () => { stairs.word = true; take(stairs.offers.at(-1)!); back(); } }); },
        down: () => { if (this.shared) this.go(DEEP.at + floor + 1); else { this.modal = false; this.go(DEEP.at + floor + 1); } }, stop: () => { if (this.plan && this.party.hosting) this.party.link?.send({ k: "wait" }); if (free()) this.diveOver(true, g, floor, show); } });
      wireOffer($(".offer", this.screen), this.profile, this.loot, () => this.panels.onChange()); this.road(); if (this.plan) { const b = this.screen.querySelector<HTMLButtonElement>("#down"); if (b) b.disabled = true; }
    };
    this.showEnd = show;
  }
  /** Everything that one way down brought. */
  private diveOver(won: boolean, g: Game, reached: number, back?: () => void) {
    this.modal = true; this.hud.word(""); const d = this.dive!, p = this.profile, better = new Set(betterFinds(p, this.loot.map(l => l.uid)).map(x => x.item.uid)), best = [...this.loot].sort((a, b) => b.rarity - a.rarity || Number(better.has(b.uid)) - Number(better.has(a.uid)) || b.level - a.level).slice(0, 8), was = this.began.hero === heroOf(p).id ? this.began : { ...heroOf(p) }, from = 0.9 + 0.4 * (heroOf(p).level - was.level), tries = playsLeft(p, DEEP_ID, dayNow()), record = deepest(p), ask = this.shared && !this.party.hosting ? T("Suggest: ") : "", time = `${Math.floor(d.time / 60)}:${String(Math.floor(d.time % 60)).padStart(2, "0")}`;
    const floors = Math.max(0, reached - d.start + 1), worst = Math.max(0, ...Object.values(heroOf(p).worn).map(i => i.wear ?? 0));
    this.screen.innerHTML = `<section class="modal end ${won ? "won" : ""} dive"><h2>${won ? "Well done" : "Knocked out"}</h2><p>${floors ? `You beat ${floors === 1 ? "one floor" : `${floors} floors`}, down to floor <b>${reached}</b>.` : `Floor ${d.start} was too hard this time.`} You keep everything you found.</p><p class="depth"><span>${record > d.best ? "New record" : "Your record"}</span><b>${record || "–"}</b></p><div class="halves"><div>${xpView(was, heroOf(p))}<dl class="stats" style="--d:.45s"><div><dt>Time</dt><dd>${time}</dd></div><div><dt>Raiders</dt><dd>${d.raiders}</dd></div><div><dt>Gold</dt><dd>${d.gold}</dd></div><div><dt>Finds</dt><dd>${d.found}</dd></div></dl>${worst >= 70 ? '<p class="note bad">Your equipment is badly worn. Let the smith repair it.</p>' : ""}</div><div>${findsView(best, better, from)}<div class="offer" style="--d:${(from + best.length * 0.14).toFixed(2)}s" hidden></div></div></div><div class="row">${back ? '<button class="main" id="tocamp"></button><button id="again">Back</button>' : `<button class="main" id="again" ${tries ? "" : "disabled"}>${tries ? `${ask}Again from floor ${d.start}` : "No tries left today"}</button><button id="tocamp"></button>`}</div>${ask ? `<p class="note">${esc(this.party.host)} is the host and chooses where to go.</p>` : ""}</section>`;
    const box = $(".end", this.screen); $("#tocamp", box).textContent = `${ask}Go to camp`; wireOffer($(".offer", box), p, this.loot, () => this.panels.onChange()); playEnd(box, was, p, best, from);
    const go = (id: string, to: number | null) => { $<HTMLButtonElement>(id, box).onclick = () => { if (this.shared) { this.go(to); box.querySelectorAll<HTMLButtonElement>("button").forEach(b => (b.disabled = true)); setTimeout(() => box.querySelectorAll<HTMLButtonElement>("button").forEach(b => (b.disabled = false)), 6000); } else { this.modal = false; this.go(to); } }; };
    go("#tocamp", null); if (back) $("#again", box).onclick = () => { play("click"); back(); }; else go("#again", DEEP.at + d.start);
  }
}
