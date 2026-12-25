import lines from "./voices.json";
/** What a raider can do to a hero that lasts (rules in core/team.ts), and how it is shown to the player and to the friends. */
export type AilId = "poison" | "dark" | "sticky" | "held";
export interface Ail { id: AilId; /** Short, for the sign beside a friend. */ name: string; ar: string; color: string; /** What the spoken line of whoever has it means. */ means: string; /** What helps, for whoever has it. */ self: string; /** The same for the friends. */ friend: string }
export type VoiceId = keyof typeof lines;
/** What is heard, in Arabic, by whoever has it and by the friends (tools/make-voices.py speaks it). */
export const VOICES = lines as Record<VoiceId, string>;
export const voiceOf = (id: AilId, mine: boolean): VoiceId => `${id}-${mine ? "self" : "friend"}`;
export const AILS: Ail[] = [
  { id: "held", name: "Held", ar: "حَبْل", color: "#e9b96a", means: "I am tied up!", self: "Hit the catcher three times", friend: "is held! Hit the catcher" },
  { id: "poison", name: "Poison", ar: "سُمّ", color: "#8fd23f", means: "I am sick!", self: "A potion or a friend close by helps", friend: "is sick. Stand close to cure" },
  { id: "dark", name: "Tears", ar: "دُمُوع", color: "#8fb4e8", means: "My eye is sick! I see nothing!", self: "Go close to a friend", friend: "cannot see. Stand close to cure" },
  { id: "sticky", name: "Glued", ar: "لَزِج", color: "#c98a4a", means: "My hand is sticky!", self: "Hit raiders to shake it off", friend: "has no skills. Stand close to cure" },
];
export const ailsOf = (h: Record<AilId, number>) => AILS.filter(a => h[a.id] > 0);
