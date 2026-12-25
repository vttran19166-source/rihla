import { T } from "../lang";
/** What the keys do on a computer, and how a player changes them. */
export type WalkMode = "click" | "keys";
interface Act { id: string; name: string; group: "fight" | "walk" | "window"; /** The key in each way to walk, then others that do the same. None: the mouse does it there. */ click: string[]; keys: string[] }
const both = (...codes: string[]) => ({ click: codes, keys: codes });
export const ACTIONS = [
  { id: "up", name: "Walk up", group: "walk", click: [], keys: ["KeyW"] }, { id: "left", name: "Walk left", group: "walk", click: [], keys: ["KeyA"] }, { id: "down", name: "Walk down", group: "walk", click: [], keys: ["KeyS"] }, { id: "right", name: "Walk right", group: "walk", click: [], keys: ["KeyD"] },
  { id: "attack", name: "Attack", group: "fight", click: ["KeyA"], keys: ["KeyJ"] },
  { id: "skill0", name: "Skill 1", group: "fight", click: ["KeyQ", "Digit1"], keys: ["Digit1"] }, { id: "skill1", name: "Skill 2", group: "fight", click: ["KeyW", "Digit2"], keys: ["Digit2"] }, { id: "skill2", name: "Skill 3", group: "fight", click: ["KeyE", "Digit3"], keys: ["Digit3"] }, { id: "skill3", name: "Skill 4", group: "fight", click: ["KeyR", "Digit4"], keys: ["Digit4"] },
  { id: "dodge", name: "Dodge", group: "fight", ...both("Space", "ShiftLeft", "Digit6") }, { id: "potion", name: "Health potion", group: "fight", click: ["KeyD", "Digit5"], keys: ["KeyQ", "Digit5"] },
  { id: "supply0", name: "Stamina potion", group: "fight", click: ["KeyG"], keys: ["KeyR"] }, { id: "supply1", name: "Dates", group: "fight", ...both("KeyZ") }, { id: "supply2", name: "Soup", group: "fight", ...both("KeyX") },
  { id: "tool", name: "Gadget", group: "fight", click: ["KeyT"], keys: ["KeyF"] }, { id: "arrows", name: "Change arrows (Archer)", group: "fight", ...both("KeyY") },
  { id: "unit0", name: "Companion 1", group: "fight", ...both("Digit7") }, { id: "unit1", name: "Companion 2", group: "fight", ...both("Digit8") }, { id: "unit2", name: "Companion 3", group: "fight", ...both("Digit9") }, { id: "call", name: "Call companions", group: "fight", ...both("KeyH") },
  { id: "use", name: "Use, open", group: "fight", click: ["KeyF"], keys: ["KeyE"] }, { id: "stop", name: "Stand still", group: "fight", click: ["KeyS"], keys: [] },
  { id: "bag", name: "Bag", group: "window", ...both("KeyI", "KeyB") }, { id: "skills", name: "Skills", group: "window", ...both("KeyK") }, { id: "units", name: "Companions", group: "window", ...both("KeyU") }, { id: "area", name: "Map", group: "window", ...both("KeyM") },
  { id: "tasks", name: "Notice board", group: "window", ...both("KeyL") }, { id: "gadgets", name: "Gadgets", group: "window", ...both("KeyO") }, { id: "story", name: "Story", group: "window", ...both("KeyN") }, { id: "village", name: "Village (in camp)", group: "window", ...both("KeyV") }, { id: "oasis", name: "Oasis (in camp)", group: "window", ...both("KeyC") }, { id: "party", name: "Play together", group: "window", ...both("KeyP") },
] as const satisfies readonly Act[];
export type ActionId = (typeof ACTIONS)[number]["id"];
/** Only the keys that a player changed. */
export type Binds = Record<WalkMode, Partial<Record<ActionId, string>>>;
export const noBinds = (): Binds => ({ click: {}, keys: {} });
/** The actions that have a key in this way to walk. */
export const actionsOf = (mode: WalkMode): readonly Act[] => ACTIONS.filter((a: Act) => a[mode].length);
/** Escape opens the menu and the arrows always walk. The others belong to the browser or to the computer. */
export const canBind = (code: string) => /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal)|Space|Shift(Left|Right)|CapsLock|Minus|Equal|Bracket(Left|Right)|Backslash|IntlBackslash|Semicolon|Quote|Backquote|Comma|Period|Slash)$/.test(code);
const SIGNS: Record<string, string> = { Space: T("Space"), ShiftLeft: "Shift", ShiftRight: "R Shift", CapsLock: "Caps", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Backslash: "\\", IntlBackslash: "\\", Semicolon: ";", Quote: "'", Backquote: "`", Comma: ",", Period: ".", Slash: "/", NumpadAdd: "Num +", NumpadSubtract: "Num -", NumpadMultiply: "Num *", NumpadDivide: "Num /", NumpadDecimal: "Num ." };
export const keyName = (code: string | undefined) => (code ? SIGNS[code] ?? code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ") : "–");

export type KeyMap = Record<ActionId, string[]>;
/** All keys of each action, the main one first. A key does one thing: what the player chose comes before the standard, and a main key before one that only does the same as another. */
export function keyMap(mode: WalkMode, binds: Binds): KeyMap {
  const mine = binds[mode], out = Object.fromEntries(ACTIONS.map(a => [a.id, []])) as unknown as KeyMap, used = new Set<string>(), acts = actionsOf(mode);
  const give = (id: string, code: string | undefined) => { if (code && !used.has(code)) { used.add(code); out[id as ActionId].push(code); } };
  for (const a of acts) give(a.id, mine[a.id as ActionId]);
  for (const a of acts) if (!mine[a.id as ActionId]) give(a.id, a[mode][0]);
  for (const a of acts) for (const code of a[mode].slice(1)) give(a.id, code);
  return out;
}
/** Puts an action on another key. When that is the main key of another action, the two change places; that action is returned. */
export function bind(mode: WalkMode, binds: Binds, id: ActionId, code: string): ActionId | null {
  const now = keyMap(mode, binds), old = now[id][0], other = actionsOf(mode).find(a => a.id !== id && now[a.id as ActionId][0] === code)?.id as ActionId | undefined, mine = binds[mode];
  mine[id] = code; if (other) { if (old && old !== code) mine[other] = old; else delete mine[other]; }
  for (const a of actionsOf(mode)) if (mine[a.id as ActionId] === a[mode][0]) delete mine[a.id as ActionId];
  return other ?? null;
}
/** Takes only what makes sense out of a save. */
export function readBinds(raw: unknown): Binds {
  const out = noBinds(); for (const mode of ["click", "keys"] as const) { const r = (raw as Partial<Record<WalkMode, unknown>> | null | undefined)?.[mode]; if (typeof r === "object" && r) for (const a of actionsOf(mode)) { const code = (r as Record<string, unknown>)[a.id]; if (typeof code === "string" && canBind(code)) out[mode][a.id as ActionId] = code; } } return out;
}
