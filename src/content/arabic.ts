/** What a player can say about their Arabic at the start, and how the scenes of the story get harder. */
export const ARABIC = [
  { name: "New to Arabic", about: "English helps you with every line. The first questions come after three maps.", ahead: 0 },
  { name: "I know some words", about: "One or two easy questions in every scene, from the start.", ahead: 1 },
  { name: "I can read Arabic", about: "Only a little English. Soon you put sentences in order and type words.", ahead: 2 },
  { name: "I speak Arabic", about: "For people who really speak it. No vowel marks, hard words explained in Arabic, typing, and long talks in camp.", ahead: 5 },
] as const;

/** mean: what does the line say? gap: which word is missing? order: put the line in order again. type: write the missing word on the keyboard. */
export type LineKind = "mean" | "gap" | "order" | "type";
/** again: a word from an earlier scene. pick: choose what it means. write: choose the Arabic. type: write it. */
export type AgainKind = "pick" | "write" | "type";
export interface Step {
  /** The part of the lines that has English below it, and the pronunciation; the longest lines keep them last. */ english: number; sound: number; /** Vowel marks are shown on every word; without it words that are known well lose them (core/lines.ts). */ marks: boolean;
  /** What is asked about lines of the scene; two sets take turns. */ asks: readonly [readonly LineKind[], readonly LineKind[]];
  /** Words from earlier scenes at the end, and how. */ again: number; how: AgainKind; /** The keyboard has only so many letters; 0: all of them. */ keys: number; /** Words too many when a line is put in order. */ strays: number; /** The word that has to be typed is shown as a picture. */ clue: boolean; /** So many wrong tries still count as right. */ slips: number;
}
/** Step 0 is only for watching. The journey moves on one step at a time. The last one is only for whoever speaks Arabic; for everyone else the one before it is the end. */
export const STEPS: readonly Step[] = [
  { english: 1, sound: 1, marks: true, asks: [[], []], again: 0, how: "pick", keys: 0, strays: 0, clue: true, slips: 1 },
  { english: 1, sound: 1, marks: true, asks: [["mean"], ["gap"]], again: 1, how: "pick", keys: 0, strays: 0, clue: true, slips: 1 },
  { english: 0.6, sound: 1, marks: true, asks: [["gap", "mean"], ["gap", "order"]], again: 2, how: "pick", keys: 0, strays: 0, clue: true, slips: 1 },
  { english: 0.3, sound: 0.6, marks: true, asks: [["type", "mean"], ["type", "order"]], again: 2, how: "write", keys: 10, strays: 0, clue: true, slips: 1 },
  { english: 0, sound: 0, marks: true, asks: [["gap", "order", "type"], ["type", "order", "type"]], again: 2, how: "type", keys: 16, strays: 0, clue: true, slips: 1 },
  { english: 0, sound: 0, marks: false, asks: [["type", "order", "type"], ["order", "type", "type"]], again: 2, how: "type", keys: 0, strays: 0, clue: true, slips: 1 },
  { english: 0, sound: 0, marks: false, asks: [["type", "order", "type", "order"], ["order", "type", "order", "type"]], again: 3, how: "type", keys: 0, strays: 3, clue: false, slips: 0 },
];
/** The map (counted from 0) from which each step begins, for someone who is new to Arabic. */
export const STEP_FROM = [0, 3, 6, 12, 18, 24] as const;
