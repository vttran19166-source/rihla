import type { Rarity } from "../content/items";
import { scrapFor, type Item } from "./items";
import { alike, canMerge, mergeNeed } from "./merge";
import { KEPT, scrapItem, type Profile } from "./profile";
import { gainOf } from "./rewards";
import { putAway, storeSize } from "./village";

/* ---------- several items of the bag at once ---------- */
/** All of one rarity, without those that are stronger than what the hero wears. */
export const ofRarity = (p: Profile, rarity: Rarity) => p.bag.filter(i => i.rarity === rarity && gainOf(p, i) <= 0);
/** Worth a second look before it becomes scrap: epic, legendary, or stronger than what the hero wears. */
export const isPrecious = (p: Profile, i: Item) => i.rarity >= KEPT || gainOf(p, i) > 0;
/** Gives how much scrap came out. */
export const scrapSeveral = (p: Profile, items: Item[]) => items.reduce((n, i) => { const worth = scrapFor(i); return scrapItem(p, i) ? n + worth : n; }, 0);
export const storeRoom = (p: Profile) => Math.max(0, storeSize(p) - p.store.length);
/** All of them, or none when there is not enough room. */
export const storeSeveral = (p: Profile, items: Item[]) => items.length > 0 && items.length <= storeRoom(p) && items.every(i => p.bag.includes(i)) && items.every(i => putAway(p, i));
/** Whether exactly these can become one better item. */
export const goTogether = (items: Item[]) => items.length > 0 && items.length === mergeNeed(items[0]!) && items.every(i => canMerge(i) && alike(i, items[0]!));
