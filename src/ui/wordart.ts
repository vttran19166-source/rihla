import ART from "../content/word-art.json";
import { picture } from "../content/pictures";
import type { Word } from "../core/game";
import { artUrl } from "../render/art";

const art = ART as Record<string, string>, urlOf = (w: Word) => artUrl(`words/${art[w.ar]}`), warm = new Map<string, HTMLImageElement>();
/** The painted picture of a word (public/art/words), or its sign when it has none. late: only load it when it comes into view. */
export const wordPic = (w: Word, late = false) => (art[w.ar] ? `<img class="wordpic" src="${urlOf(w)}" alt="" width="256" height="256"${late ? ' loading="lazy"' : ""}>` : picture(w.pic));
/** Loads pictures before they are asked for, so that they do not come in after the question. */
export const warmPics = (words: readonly Word[]) => { for (const w of words) if (art[w.ar] && !warm.has(w.ar)) { const i = new Image(); i.src = urlOf(w); warm.set(w.ar, i); } };
