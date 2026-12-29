/** Turns text into the numbers a speech model knows, and back. Its pieces of words are in one list; the earlier a piece stands there, the earlier it is put together. */
export class Pieces {
  private at = new Map<string, number>(); private strange = new Set<number>();
  constructor(private list: string[]) { list.forEach((p, i) => { this.at.set(p, i); const byte = /^<0x(..)>$/.exec(p); if (byte ? /^(4[1-9A-F]|5[0-9A]|6[1-9A-F]|7[0-9A]|C.|D[0-7C-F]|E[0-9A-E]|F.)$/.test(byte[1]!) : /(?!\p{Script=Arabic})\p{L}/u.test(p)) this.strange.add(i); }); }
  /** A piece with letters that are not Arabic. The model knows them, but nobody is asked for them. */
  foreign(id: number): boolean { return this.strange.has(id); }
  ids(text: string): number[] {
    const w = [..."▁" + text.trim().replace(/ +/g, "▁")];
    for (;;) { let best = Infinity, k = -1; for (let i = 0; i + 1 < w.length; i++) { const n = this.at.get(w[i]! + w[i + 1]!); if (n !== undefined && n < best) { best = n; k = i; } } if (k < 0) break; w.splice(k, 2, w[k]! + w[k + 1]!); }
    return w.flatMap(p => { const n = this.at.get(p); return n !== undefined ? [n] : [...new TextEncoder().encode(p)].map(b => this.at.get(`<0x${b.toString(16).toUpperCase().padStart(2, "0")}>`) ?? 0); });
  }
  text(ids: readonly number[]): string {
    const bytes: number[] = [], enc = new TextEncoder(); for (const i of ids) { const p = this.list[i] ?? "", m = /^<0x(..)>$/.exec(p); if (m) bytes.push(parseInt(m[1]!, 16)); else bytes.push(...enc.encode(p)); }
    return new TextDecoder().decode(new Uint8Array(bytes)).replace(/▁/g, " ").trim();
  }
}
