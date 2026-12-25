export type HeroId = "wanderer" | "archer" | "breaker" | "guide" | "assassin";
export type Shape = "arc" | "ring" | "line" | "shots" | "rain" | "dash" | "leap" | "spin" | "ward" | "flurry" | "crack" | "blow" | "aid" | "banner" | "smoke";
export interface Skill {
  id: string; name: string; /** Shown when it is used, so the word is learned by playing. */ ar?: string; info: string; shape: Shape;
  /** Damage as a multiple of the hero's damage, per hit. */
  mult: number; cost: number; cooldown: number; unlock: number;
  range?: number; angle?: number; width?: number; count?: number; spread?: number; pierce?: boolean; time?: number;
  /** What a shot looks like, and how fast it goes. */ shot?: "camel" | "dagger" | "stone" | "heavy" | "ring" | "javelin" | "mill" | "jar" | "prick" | "gust" | "sky" | "trap" | "disc"; /** Comes back like a ring. */ back?: boolean; splash?: number; flight?: number; /** Heals this part of all health. */ heal?: number;
  stun?: number; slow?: number; burn?: number; push?: number;
  /** Seconds before the hit, and after it. */
  wind: number; rest: number; color: string;
}
export interface HeroClass { id: HeroId; name: string; about: string; /** What only this class does, always. */ passive: string; weapon: "blade" | "bow" | "greatsword" | "spear" | "daggers"; health: number; damage: number; speed: number; size: number; basic: Skill; /** Used instead of the basic attack when a raider stands close. */ near?: Skill; skills: Skill[] }
const S = (s: Partial<Skill> & Pick<Skill, "id" | "name" | "info" | "shape" | "mult">): Skill => ({ cost: 0, cooldown: 0, unlock: 1, wind: 0.16, rest: 0.18, color: "#fff3cf", ...s });

export const HEROES: HeroClass[] = [
  { id: "wanderer", name: "Swordsman", about: "Fast blade. Stays close and never stands still.", passive: "Rhythm: every hit with the sword makes the next ones 3% faster, up to 24%", weapon: "blade", health: 144, damage: 1.1, speed: 4.6, size: 1.12,
    basic: S({ id: "cut", name: "Scimitar", info: "Cuts everything in front of you", shape: "arc", mult: 1, range: 1.75, angle: 1.05, wind: 0.13, rest: 0.19 }),
    skills: [
      S({ id: "crescent", name: "Flying Crescent", ar: "هِلَالٌ طَائِر", info: "Throws a cutting wave through all raiders in a line", shape: "shots", mult: 1.9, cost: 22, cooldown: 1.2, count: 1, pierce: true, range: 8, width: 0.95, color: "#ffd35c" }),
      S({ id: "dash", name: "Dash Strike", ar: "ضَرْبَةٌ سَرِيعَة", info: "Dashes through raiders and cuts them", shape: "dash", mult: 2.3, cost: 20, cooldown: 4, unlock: 3, range: 4.5, width: 0.95, wind: 0.05, rest: 0.1, color: "#fff3cf" }),
      S({ id: "whirl", name: "Sand Whirl", ar: "دَوَّامَة", info: "Spins for 2 seconds; you can keep walking", shape: "spin", mult: 0.85, cost: 38, cooldown: 7, unlock: 6, range: 2.1, time: 2, slow: 0.4, color: "#f2c777" }),
      S({ id: "hundred", name: "Hundred Cuts", ar: "مِئَةُ ضَرْبَة", info: "Strikes up to 9 raiders around you at once, one after the other", shape: "flurry", mult: 3.2, cost: 50, cooldown: 16, unlock: 10, range: 6, count: 9, color: "#ffd35c" })] },
  { id: "archer", name: "Archer", about: "Strong from afar, weak up close. Keep moving.", passive: "Long shot: +25% damage to raiders more than 5 steps away", weapon: "bow", health: 95, damage: 0.95, speed: 4.7, size: 1.02,
    basic: S({ id: "arrow", name: "Arrow", info: "Shoots the nearest raider", shape: "shots", mult: 1, count: 1, range: 8.5, width: 0.35, wind: 0.14, rest: 0.22, color: "#ffe14a" }),
    skills: [
      S({ id: "fan", name: "Arrow Fan", ar: "سِهَام", info: "Shoots 7 arrows in a wide fan", shape: "shots", mult: 1.05, cost: 24, cooldown: 1.6, count: 7, spread: 1.15, range: 7, width: 0.35, color: "#ffe14a" }),
      S({ id: "pierce", name: "Piercing Shot", ar: "سَهْمٌ ثَاقِب", info: "One heavy arrow through everything; pushes back", shape: "shots", mult: 3.4, cost: 26, cooldown: 4, unlock: 3, count: 1, pierce: true, range: 11, width: 0.65, push: 1.4, wind: 0.32, color: "#fff6b0" }),
      S({ id: "rain", name: "Arrow Rain", ar: "مَطَرُ السِّهَام", info: "Arrows fall on one place for 3 seconds and slow raiders", shape: "rain", mult: 0.75, cost: 38, cooldown: 8, unlock: 6, range: 2.5, time: 3, slow: 0.5, color: "#ffe14a" }),
      S({ id: "bolt", name: "Storm Arrow", ar: "سَهْمُ الْعَاصِفَة", info: "Lightning jumps between up to 8 raiders and stuns them", shape: "flurry", mult: 2.9, cost: 50, cooldown: 15, unlock: 10, range: 8, count: 8, stun: 1.2, color: "#9fe7ff" })] },
  { id: "breaker", name: "Heavy Swordsman", about: "Slow and tough. Every blow with his huge sword stuns.", passive: "Sturdy: takes 12% less damage and breaks guards twice as fast. With friends, raiders he hits go for him", weapon: "greatsword", health: 148, damage: 1.04, speed: 4.1, size: 1.2,
    basic: S({ id: "smash", name: "Greatsword", info: "A wide, heavy swing", shape: "arc", mult: 1.5, range: 1.85, angle: 1.3, wind: 0.38, rest: 0.42, push: 0.35, stun: 0.35 }),
    skills: [
      S({ id: "slam", name: "Ground Slam", ar: "رَجَّةُ الْأَرْض", info: "Shakes the ground around you and stuns", shape: "ring", mult: 1.5, cost: 25, cooldown: 4, range: 2.8, stun: 1.6, wind: 0.32, color: "#ff9d3c" }),
      S({ id: "leap", name: "Boulder Leap", ar: "قَفْزَة", info: "Jumps onto raiders and lands with a crash that stuns", shape: "leap", mult: 2.1, cost: 26, cooldown: 7, unlock: 3, range: 5.5, width: 2.2, wind: 0.05, rest: 0.3, push: 0.8, stun: 1, color: "#ff9d3c" }),
      S({ id: "ward", name: "Stone Skin", ar: "جِلْدُ الْحَجَر", info: "For 6 seconds you take half damage and hit back whoever hits you", shape: "ward", mult: 0.9, cost: 30, cooldown: 14, unlock: 6, time: 6, color: "#c8bda8" }),
      S({ id: "crack", name: "Earthsplitter", ar: "شَقُّ الْأَرْض", info: "Splits the ground in a long line, stuns and leaves it burning", shape: "crack", mult: 3.8, cost: 50, cooldown: 16, unlock: 10, range: 8, width: 1.25, stun: 2, burn: 0.6, wind: 0.34, color: "#ff7a2c" })] },
  { id: "guide", name: "Support", about: "Keeps the caravan alive and makes companions fierce.", passive: "Leader of the caravan: companions hit 45% harder and have 45% more health", weapon: "spear", health: 135, damage: 0.95, speed: 4.5, size: 1.1,
    basic: S({ id: "thrust", name: "Spear", info: "A long thrust through everything in front of you", shape: "arc", mult: 0.95, range: 2.5, angle: 0.5, wind: 0.15, rest: 0.22 }),
    skills: [
      S({ id: "aid", name: "Bandages", ar: "ضِمَادَات", info: "Heals you and all companions, cures you and friends close by, and drives raiders back", shape: "aid", mult: 1.2, cost: 28, cooldown: 7, range: 2.8, heal: 0.16, push: 0.6, color: "#8fd66f" }),
      S({ id: "charge", name: "Pushing Charge", ar: "هُجُوم", info: "Runs forward with the spear and stuns everyone in the way", shape: "dash", mult: 2, cost: 22, cooldown: 5, unlock: 3, range: 4, width: 1, stun: 0.8, wind: 0.06, rest: 0.12, color: "#d9f0b0" }),
      S({ id: "banner", name: "Rally Banner", ar: "رَايَة", info: "For 8 seconds everyone near the banner hits 35% harder and heals", shape: "banner", mult: 0, cost: 36, cooldown: 14, unlock: 6, range: 3.6, time: 8, heal: 0.02, color: "#8fd66f" }),
      S({ id: "herd", name: "Caravan Charge", ar: "قَافِلَة", info: "Five camels run through the raiders", shape: "shots", mult: 2.6, cost: 50, cooldown: 16, unlock: 10, count: 5, spread: 0.5, pierce: true, range: 11, width: 1.2, push: 1.2, shot: "camel", flight: 9, wind: 0.3, color: "#f2c777" })] },
  { id: "assassin", name: "Assassin", about: "Bow from afar, two daggers up close. Quick in, quick out.", passive: "First strike: +40% damage to raiders that are still unhurt, and to stunned ones", weapon: "daggers", health: 107, damage: 0.92, speed: 5, size: 1.04,
    basic: S({ id: "quickshot", name: "Bow and daggers", info: "Shoots from afar and stabs up close", shape: "shots", mult: 0.85, count: 1, range: 6.5, width: 0.35, wind: 0.13, rest: 0.22, color: "#ff8d7a" }),
    near: S({ id: "stab", name: "Daggers", info: "Two quick stabs", shape: "arc", mult: 0.98, range: 1.6, angle: 0.85, wind: 0.09, rest: 0.14, color: "#ffd0c4" }),
    skills: [
      S({ id: "step", name: "Shadow Step", ar: "خُطْوَةُ الظِّلّ", info: "Dashes through raiders with both daggers", shape: "dash", mult: 2.1, cost: 20, cooldown: 3, range: 4.8, width: 0.9, wind: 0.04, rest: 0.08, color: "#ff8d7a" }),
      S({ id: "knives", name: "Ring of Knives", ar: "سَكَاكِين", info: "Throws 12 knives in all directions", shape: "shots", mult: 1.15, cost: 26, cooldown: 4, unlock: 3, count: 12, spread: 5.76, range: 5.5, width: 0.4, shot: "dagger", flight: 13, color: "#ffd0c4" }),
      S({ id: "smoke", name: "Smoke Pot", ar: "دُخَان", info: "Jumps back out of a cloud of smoke. It stuns; your next hits come faster", shape: "smoke", mult: 1.6, cost: 30, cooldown: 9, unlock: 6, range: 2.6, stun: 1.6, wind: 0.03, rest: 0.1, color: "#c9bfd2" }),
      S({ id: "tenfold", name: "Ten Marks", ar: "عَشْرُ ضَرَبَات", info: "Strikes up to 10 raiders around you, the strongest first", shape: "flurry", mult: 3.1, cost: 50, cooldown: 15, unlock: 10, range: 7.5, count: 10, burn: 0.5, color: "#ff5a48" })] },
];
/** Heavy Swordsman: the part of a hit that gets through. Support: how much stronger companions are. */
export const STURDY = 0.88, LEADER = 1.45;
export const heroById = (id: HeroId) => HEROES.find(h => h.id === id)!;

export type TalentId = "vigor" | "guard" | "edge" | "haste" | "fortune" | "breath";
/** Talents work for every hero. Each has 5 ranks. */
export const TALENTS: { id: TalentId; name: string; info: (rank: number) => string }[] = [
  { id: "edge", name: "Sharp Eye", info: n => `+${n * 3}% critical hits` }, { id: "guard", name: "Tough", info: n => `+${n * 6}% health` }, { id: "haste", name: "Quick Hands", info: n => `+${n * 4}% attack speed` },
  { id: "vigor", name: "Deep Breath", info: n => `+${n * 12}% stamina recovery` }, { id: "breath", name: "Traveler's Rest", info: n => `Every defeat heals ${(n * 0.4).toFixed(1)}% health` }, { id: "fortune", name: "Good Finds", info: n => `+${n * 8}% gold and loot` },
];
export const RANK_MAX = 5;
