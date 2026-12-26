/* Friends: names of other accounts that this player wants to find again. Only the own list; the other player is not asked and not told. */
export const FRIENDS_MAX = 50;
const same = (a: string, b: string) => a.normalize("NFKC").toLowerCase() === b.normalize("NFKC").toLowerCase();
export const isFriend = (list: string[], name: string) => list.some(f => same(f, name));
/** Adds the name, or takes it off. False when the list is full. */
export function toggleFriend(p: { friends: string[] }, name: string): boolean {
  if (isFriend(p.friends, name)) { p.friends = p.friends.filter(f => !same(f, name)); return true; }
  if (p.friends.length >= FRIENDS_MAX) return false; p.friends = [...p.friends, name]; return true;
}
export function readFriends(x: unknown): string[] {
  const out: string[] = []; for (const f of Array.isArray(x) ? x : []) if (typeof f === "string" && /^[\p{L}\p{M}\p{N} ]{1,14}$/u.test(f) && f.trim() && !isFriend(out, f)) out.push(f);
  return out.slice(0, FRIENDS_MAX);
}
