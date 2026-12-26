import { NOUNS, RULES, ruleById, type GateQuestion, type Noun, type Rule } from "../content/grammar";
import type { Profile } from "./profile";
import { pick, shuffle, type Rng } from "./rng";
import { speaks } from "./words";

/** Right answers that open a gate. */
export const GATE_ANSWERS = 3;
/** From so many right answers on a rule is known, and the next gate has a new one. Whoever already knew some Arabic moves on sooner. */
export const knownFrom = (p: Profile) => ((p.arabic ?? 0) >= 1 ? GATE_ANSWERS : GATE_ANSWERS * 2);
const times = (p: Profile, r: Rule) => p.grammar[r.id] ?? 0;
/** Whoever speaks Arabic begins with the hard rules. */
const HARD_FIRST = [...RULES.filter(r => r.upper), ...RULES.filter(r => !r.upper)];
/** The rule of the next gate: the first one that is not known yet, or else the one that was practised least. */
export function nextRule(p: Profile): Rule { return (speaks(p) ? HARD_FIRST : RULES).find(r => times(p, r) < knownFrom(p)) ?? RULES.reduce((a, b) => (times(p, b) < times(p, a) ? b : a)); }
/** The gatekeeper has explained this rule before. */
export const knowsRule = (p: Profile, r: Rule) => times(p, r) > 0;

const nounsFor = (r: Rule, fem?: boolean) => NOUNS.filter(n => (!r.only || r.only(n)) && (fem === undefined || n.fem === fem));
/** One question. before: nouns that were just asked. */
export function askRule(r: Rule, rng: Rng, fem?: boolean, before: readonly string[] = []): GateQuestion {
  const all = nounsFor(r, fem), pool = all.length ? all : nounsFor(r), fresh = pool.filter(n => !before.includes(n.pic)), n: Noun = pick(fresh.length ? fresh : pool, rng);
  const q = r.make(n, pick(NOUNS.filter(o => o.fem === n.fem && o !== n), rng), rng()); return { rule: r.id, ...q, options: shuffle(q.options, rng) };
}
/** The questions of one gate. At a rule that was explained before, one of them is about an older rule. Masculine and feminine both come up. */
export function gateQuestions(p: Profile, r: Rule, rng: Rng): GateQuestion[] {
  const old = knowsRule(p, r) ? RULES.filter(o => o !== r && knowsRule(p, o)) : [], back = old.length ? pick(old, rng) : null, first = rng() < 0.5, out: GateQuestion[] = [];
  for (let i = 0; i < GATE_ANSWERS; i++) out.push(askRule(back && i === GATE_ANSWERS - 1 ? back : r, rng, i === 0 ? first : i === 1 ? !first : undefined, out.map(q => q.pic)));
  return out;
}
/** After a mistake the same kind of question comes back with another thing. */
export const askAgain = (q: GateQuestion, rng: Rng): GateQuestion => askRule(ruleById(q.rule)!, rng, NOUNS.find(n => q.pic.startsWith(n.pic))?.fem, [q.pic]);
export function learned(p: Profile, q: GateQuestion) { p.grammar[q.rule] = Math.min(999, (p.grammar[q.rule] ?? 0) + 1); }

export const readGrammar = (raw: unknown): Record<string, number> => { const r = (typeof raw === "object" && raw ? raw : {}) as Record<string, unknown>; return Object.fromEntries(RULES.flatMap(({ id }) => { const n = r[id]; return typeof n === "number" && n >= 1 ? [[id, Math.min(999, Math.floor(n))]] : []; })); };
