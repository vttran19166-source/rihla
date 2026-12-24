import { STAGES } from "../content/acts";
import { SCENES, type StoryScene } from "../content/story";
import { isReached, type Profile } from "./profile";

/** What happens at one moment of a line: who or what, and where to. */
export interface Act { at: number; does: (typeof DOES)[number]; who: string; to: number; what: string }
export const DOES = ["walk", "run", "turn", "hop", "strike", "hit", "burst", "take", "drop", "open", "show", "fall", "shake", "flash", "sound"] as const;
/** Reads "walk hero 1; wait 0.5; strike hero" from content/story.ts. */
export function readActs(text = ""): Act[] {
  let at = 0; const out: Act[] = [];
  for (const part of text.split(";").map(x => x.trim()).filter(Boolean)) {
    const [does = "", who = "", more = ""] = part.split(" "); if (does === "wait") { at += Number(who); continue; }
    if (!DOES.includes(does as Act["does"])) throw new Error(`Unknown act: ${part}`); out.push({ at, does: does as Act["does"], who, to: Number(more), what: more });
  }
  return out;
}
/** A figure or a thing with its place: "tomato#2 1.5" or "tree -2 0.1 1". */
export function readPlace(text: string) { const [id = "", x, depth, look] = text.split(" "); return { id, kind: id.split("#")[0]!, x: Number(x), depth: Number(depth ?? 0.5), look: Number(look ?? 0) }; }

export const scenesOf = (stage: number, when: StoryScene["when"]) => SCENES.filter(s => s.map === STAGES[stage]?.id && s.when === when);
/** The scenes that play by themselves: each once, unless the player turned the story off. */
export const dueScenes = (p: Profile, stage: number, when: StoryScene["when"]) => (p.scenes ? scenesOf(stage, when).filter(s => !p.story.includes(s.id)) : []);
export function sawScene(p: Profile, id: string) { if (!p.story.includes(id)) p.story.push(id); }
/** In the story book: the road has led there. Whoever beat a map before there was a story can watch it, too. */
export function canWatch(p: Profile, s: StoryScene): boolean { const i = STAGES.findIndex(x => x.id === s.map); return p.story.includes(s.id) || (s.when === "after" ? (p.cleared[s.map] ?? 0) > 0 : isReached(p, i, 0)); }
