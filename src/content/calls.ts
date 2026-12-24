/** What the player calls to the companions, in Arabic. */
export const CALL = {
  ar: "تَعَالَ", tr: "taʿāla", en: "come",
  /** Said to one, to a group, and in everyday speech. Also how a browser may write it down. */
  heard: ["تعال", "تعالى", "تعالي", "تعالوا", "تعالو", "تعالا", "هلم"],
  /** Seconds they stay close, seconds until the next call, and how much faster they run. */
  stay: 4, wait: 20, fast: 2.3,
} as const;
/** Other commands, to choose from when there is no microphone. */
export const OTHER_CALLS = [{ ar: "قِفْ", en: "stop" }, { ar: "اِذْهَبْ", en: "go" }, { ar: "اِجْلِسْ", en: "sit" }, { ar: "اُنْظُرْ", en: "look" }, { ar: "اِنْتَظِرْ", en: "wait" }];
