/* Finds the word in what the microphone gives: where speaking begins and where it ends. Nothing here knows about the browser. */
/** Samples in a second, as speech recognition wants them. */
export const RATE = 16_000;
const FRAME = RATE / 50;
export const EAR = { /** Seconds to begin speaking. */ wait: 6, /** The longest thing that is said. */ most: 6, /** Seconds of quiet that end it. */ pause: 0.7, /** Shorter than this it was a click. */ least: 0.1, /** Kept before and after, because words begin and end softly. */ edge: 0.25, /** Louder than this in any room. */ loud: 0.006, /** Someone speaks when it is so many times louder than the room; in a loud room words do not stand out more. */ over: 2.2 } as const;

/** Takes sound piece by piece. add: "wait" until something is said, "speech" while it is, "end" when there is a word, "quiet" when nothing came. */
export class Ear {
  private sound: Float32Array[] = []; private rest = new Float32Array(0); private levels: number[] = []; private from = 0; private first = -1; private last = -1; private over: "end" | "quiet" | null = null;
  /** How loud it is now, 0 to 1, for the button. */ level = 0;
  add(piece: Float32Array): "wait" | "speech" | "end" | "quiet" {
    if (this.over) return this.over; const all = new Float32Array(this.rest.length + piece.length); all.set(this.rest); all.set(piece, this.rest.length); let at = 0;
    for (; at + FRAME <= all.length; at += FRAME) { this.frame(all.slice(at, at + FRAME)); if (this.over) break; }
    this.rest = all.slice(at); return this.over ?? (this.first >= 0 ? "speech" : "wait");
  }
  private frame(f: Float32Array) {
    let mean = 0, sum = 0; for (const x of f) mean += x / f.length; for (const x of f) sum += (x - mean) ** 2; const now = Math.sqrt(sum / f.length), n = this.sound.push(f) - 1; this.levels.push(now); this.level = Math.min(1, now * 8);
    // the room is as loud as its quietest moments in the last three seconds; the very first ones may be empty
    const past = this.levels.slice(-150).filter(x => x > 0).sort((a, b) => a - b), room = past[Math.floor(past.length * 0.1)] ?? 0, heard = this.levels.slice(this.from), soft = heard.map((x, i) => (x + (heard[i - 1] ?? x) + (heard[i - 2] ?? x)) / 3), top = Math.max(...soft);
    // the border lies between the room and the voice, so the end of a word is found in a loud room too. While nothing stands out, nobody has spoken; but someone may begin at once, before there was any quiet
    const border = Math.max(EAR.loud, Math.sqrt(room * top)), speaks = heard.map(x => x > border), begun = top > EAR.loud && top > room * EAR.over;
    const last = begun ? speaks.lastIndexOf(true) : -1; if (last < 0) { // whoever talks on and on becomes as loud as the room
      if (this.first >= 0 && n - this.first >= 100) { this.over = "end"; return; } this.first = this.last = -1; if (n / 50 > EAR.wait) this.over = "quiet"; return; }
    // the word, with pauses as they are inside words; what came long before it was something else
    let first = last, loud = 0; for (let i = last; i >= 0 && first - i <= EAR.pause * 50; i--) if (speaks[i]) { first = i; loud++; }
    this.first = this.from + first; this.last = this.from + last;
    if (n - this.last > EAR.pause * 50) { if (loud / 50 >= EAR.least) { this.over = "end"; return; } this.first = this.last = -1; this.from = n + 1; }
    if (this.first >= 0 && last - first > EAR.most * 50) this.over = "end"; else if (this.first < 0 && n / 50 > EAR.wait) this.over = "quiet";
  }
  /** What was said, with a little before and after, and always equally loud. */
  take(): Float32Array {
    if (this.first < 0) return new Float32Array(0); const edge = Math.round(EAR.edge * 50), part = this.sound.slice(Math.max(0, this.first - edge), this.last + edge + 1), out = new Float32Array(part.length * FRAME); part.forEach((f, i) => out.set(f, i * FRAME));
    let mean = 0, top = 0; for (const x of out) mean += x / out.length; for (let i = 0; i < out.length; i++) { out[i]! -= mean; top = Math.max(top, Math.abs(out[i]!)); } if (top) for (let i = 0; i < out.length; i++) out[i]! *= 0.7 / top; return out;
  }
}
/** From the speed of a microphone to RATE. Each new sample is the mean of those it stands for, so high tones do not turn into others. */
export class Slower {
  private at = 0; private sum = 0; private n = 0; constructor(private from: number) {}
  add(x: Float32Array): Float32Array { if (this.from === RATE) return x; const out: number[] = []; for (const v of x) { this.sum += v; this.n++; this.at += RATE / this.from; while (this.at >= 1) { this.at--; out.push(this.sum / this.n); if (this.at < 1) { this.sum = 0; this.n = 0; } } } return Float32Array.from(out); }
}
