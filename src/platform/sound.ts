/** Short sound effects made in code. There is no music in this game. */
let ctx: AudioContext | null = null, on = true, noise: AudioBuffer | null = null; const last = new Map<string, number>();
export const setSound = (v: boolean) => { on = v; }, hearing = () => on;
export function wakeSound() { if (!ctx && "AudioContext" in window) ctx = new AudioContext(); if (ctx?.state === "suspended") void ctx.resume(); }
function tone(freq: number, to: number, time: number, type: OscillatorType, volume: number, wait = 0) { const c = ctx!, t = c.currentTime + wait, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + time); g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time); o.connect(g).connect(c.destination); o.start(t); o.stop(t + time); }
function hiss(from: number, to: number, time: number, volume: number, wait = 0) {
  const c = ctx!, t = c.currentTime + wait; if (!noise) { noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; f.type = "bandpass"; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + time); g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time); s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 0.5); s.stop(t + time);
}
const SOUNDS = {
  heavy: () => { hiss(1300, 300, 0.2, 0.32); tone(120, 60, 0.16, "triangle", 0.16); }, thrust: () => { hiss(1800, 4200, 0.09, 0.22); }, heart: () => { tone(62, 40, 0.13, "sine", 0.55); tone(56, 36, 0.15, "sine", 0.42, 0.2); },
  swing: () => hiss(2600, 700, 0.12, 0.22), arrow: () => { hiss(3800, 1500, 0.09, 0.2); tone(300, 160, 0.06, "triangle", 0.12); }, hit: () => { hiss(900, 300, 0.07, 0.35); tone(190, 80, 0.08, "triangle", 0.25); }, crit: () => { hiss(1500, 300, 0.12, 0.45); tone(260, 60, 0.15, "square", 0.12); },
  hurt: () => { tone(170, 60, 0.16, "sawtooth", 0.16); hiss(500, 160, 0.12, 0.3); }, squash: () => { tone(420, 90, 0.11, "sine", 0.24); hiss(1200, 260, 0.13, 0.25); }, slam: () => { tone(110, 32, 0.36, "sine", 0.5); hiss(420, 90, 0.3, 0.5); }, skill: () => { hiss(700, 3200, 0.2, 0.25); tone(220, 440, 0.14, "triangle", 0.12); },
  rocket: () => { tone(500, 2100, 0.5, "sine", 0.12); hiss(1800, 5200, 0.5, 0.14); for (const w of [0.55, 0.8, 0.98, 1.16]) { hiss(2600, 500, 0.24, w < 0.6 ? 0.4 : 0.2, w); tone(150, 45, 0.22, "sine", w < 0.6 ? 0.4 : 0.16, w); } }, flame: () => { hiss(500, 2600, 0.4, 0.34); tone(140, 260, 0.25, "triangle", 0.12); }, iron: () => { tone(980, 900, 0.22, "triangle", 0.16); tone(1470, 1400, 0.16, "square", 0.04); hiss(3200, 1400, 0.08, 0.3); }, wood: () => { tone(240, 110, 0.09, "triangle", 0.3); tone(180, 90, 0.1, "triangle", 0.26, 0.11); hiss(700, 300, 0.12, 0.2); },
  whistle: () => { tone(1900, 2500, 0.12, "sine", 0.14); tone(2500, 2100, 0.3, "sine", 0.16, 0.13); }, buzz: () => { tone(210, 240, 0.35, "sawtooth", 0.07); tone(238, 205, 0.45, "sawtooth", 0.06, 0.12); }, leaves: () => { hiss(2600, 4200, 0.13, 0.22); hiss(3800, 2000, 0.18, 0.2, 0.1); },
  dodge: () => hiss(500, 1900, 0.16, 0.2), coin: () => { tone(1180, 1180, 0.05, "square", 0.045); tone(1560, 1560, 0.1, "square", 0.045, 0.05); }, pick: () => tone(480, 760, 0.09, "triangle", 0.18), rare: () => { tone(620, 640, 0.14, "triangle", 0.2); tone(930, 940, 0.2, "triangle", 0.18, 0.1); }, legend: () => { tone(392, 392, 0.16, "triangle", 0.22); tone(587, 587, 0.16, "triangle", 0.22, 0.12); tone(880, 880, 0.45, "triangle", 0.24, 0.24); hiss(3000, 6000, 0.5, 0.08, 0.2); },
  // the rarer, the longer: an epic find has a deep knock and a shimmer, a beaten leader falls heavily first
  epic: () => { tone(150, 90, 0.18, "sine", 0.3); tone(523, 530, 0.18, "triangle", 0.2, 0.08); tone(784, 790, 0.32, "triangle", 0.22, 0.2); hiss(2600, 5200, 0.35, 0.06, 0.2); }, fell: () => { tone(130, 34, 0.5, "sine", 0.5); hiss(600, 90, 0.45, 0.45); tone(196, 190, 0.16, "triangle", 0.2, 0.4); tone(392, 392, 0.5, "triangle", 0.24, 0.56); hiss(2200, 4800, 0.5, 0.08, 0.56); }, wear: () => { hiss(2400, 900, 0.1, 0.28); tone(740, 700, 0.12, "triangle", 0.16, 0.05); tone(990, 970, 0.18, "triangle", 0.12, 0.11); },
  level: () => { tone(440, 440, 0.1, "triangle", 0.2); tone(660, 660, 0.14, "triangle", 0.22, 0.1); tone(880, 880, 0.36, "triangle", 0.2, 0.21); }, potion: () => { tone(320, 640, 0.1, "sine", 0.2); tone(420, 840, 0.12, "sine", 0.18, 0.09); }, open: () => { hiss(700, 240, 0.16, 0.3); tone(210, 330, 0.16, "triangle", 0.2, 0.05); }, jar: () => { hiss(3400, 1100, 0.13, 0.35); tone(720, 260, 0.07, "square", 0.05); }, click: () => tone(560, 380, 0.04, "triangle", 0.14), no: () => tone(170, 130, 0.12, "square", 0.06), chain: () => hiss(5200, 1500, 0.18, 0.3), roar: () => { tone(120, 58, 0.6, "sawtooth", 0.2); hiss(300, 120, 0.6, 0.4); }, dead: () => { tone(260, 60, 0.7, "triangle", 0.3); }, win: () => { tone(523, 523, 0.14, "triangle", 0.2); tone(784, 784, 0.4, "triangle", 0.22, 0.13); },
};
export type Sound = keyof typeof SOUNDS;
export function play(name: Sound) { if (!on || !ctx || ctx.state !== "running") return; const t = ctx.currentTime; if (t - (last.get(name) ?? -1) < 0.045) return; last.set(name, t); SOUNDS[name](); }

/* ---------- spoken lines ---------- */
const lines = new Map<string, Promise<AudioBuffer | null>>(); let speaking = 0, urgent = false;
const line = (id: string) => { let l = lines.get(id); if (!l) lines.set(id, l = fetch(`/voice/${id}.mp3`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => ctx!.decodeAudioData(b)).catch(() => { lines.delete(id); return null; })); return l; };
/** Loads them before they are needed, so that they come at once. */
export const readyVoices = (ids: readonly string[]) => { if (ctx && on) for (const id of ids) void line(id); };
/** One line at a time. What the player has (`mine`) is said first; a line about a friend waits for nobody and is left out instead. */
export async function say(id: string, mine: boolean) {
  if (!on || !ctx || ctx.state !== "running" || (ctx.currentTime < speaking && (urgent || !mine))) return;
  const c = ctx; speaking = c.currentTime + 1; urgent = mine; const b = await line(id); if (!b || !on) { speaking = 0; return; }
  voice?.stop(); const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = mine ? 0.9 : 0.75; s.connect(g).connect(c.destination); s.start(); voice = s; speaking = c.currentTime + b.duration + 0.3;
}
let voice: AudioBufferSourceNode | null = null;
