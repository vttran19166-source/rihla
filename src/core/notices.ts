/** A message in the middle of the world. rank: how much it matters; time: how long it is read; keep: how long it may wait for its turn. All in seconds. */
export interface Notice { rank: number; time: number; keep: number; show: () => void; hide: () => void; /** False when it is no longer true by the time it would be shown. */ still?: () => boolean }

/** One message at a time, the most important first. A message that started is always finished; one that waited too long is left out. */
export class Notices {
  private queue: { n: Notice; waited: number }[] = []; private left = 0; now: Notice | null = null;
  add(n: Notice) { this.queue.push({ n, waited: 0 }); if (!this.now) this.next(); }
  step(dt: number) {
    for (const q of this.queue) q.waited += dt;
    if (this.now && (this.left -= dt) <= 0) { this.now.hide(); this.now = null; }
    if (!this.now) this.next();
  }
  clear() { this.queue = []; this.now?.hide(); this.now = null; }
  private next() {
    this.queue = this.queue.filter(q => q.waited <= q.n.keep && (q.n.still?.() ?? true)); if (!this.queue.length) return;
    const best = this.queue.reduce((a, b) => (b.n.rank > a.n.rank ? b : a)); this.queue.splice(this.queue.indexOf(best), 1);
    this.now = best.n; this.left = best.n.time; best.n.show();
  }
}
/** How long a text stays: enough to read it, and never too long. */
export const readTime = (letters: number, least: number, most: number) => Math.min(most, Math.max(least, 1.4 + letters * 0.05));
