import { STAGES } from "../content/acts";
import { actorOf, type StoryScene } from "../content/story";
import type { Look } from "../core/look";
import { pronounce } from "../core/script";
import { canSpeak, recall, remember, speak } from "../platform/device";
import { hearing, play } from "../platform/sound";
import { Stage } from "../render/stage";
import { $, icon } from "./dom";

export interface FilmOptions { look: Look; shake: boolean; /** Shown under the words: with friends the map goes on. */ note?: string }
type How = "done" | "skip" | "cut";
/** Plays one scene of the story on the whole screen, line by line in Arabic. "cut": something else needed the screen. */
export class Film {
  private alive = true; private at = -1; private stage: Stage; private last = 0; private end: (how: How) => void = () => {}; private since = 0; readonly over = new Promise<How>(r => { this.end = r; });
  constructor(private root: HTMLElement, private scene: StoryScene, private o: FilmOptions) {
    const s = STAGES.find(x => x.id === scene.map)!, more = this.help;
    root.innerHTML = `<section class="film${more ? "" : " only"}" role="dialog" aria-label="${scene.title}"><canvas></canvas><header><p><b>${scene.title}</b><span>${scene.id === "start" ? "Rihla" : s.name} <bdi lang="ar">${scene.id === "start" ? "رِحْلَة" : s.ar}</bdi></span></p><button id="help" aria-pressed="${more}" aria-label="Show English">EN</button><button id="skip">Skip</button></header><div class="speech" aria-live="polite"></div></section>`;
    this.stage = new Stage($<HTMLCanvasElement>("canvas", root), scene, o.look); this.stage.hideFalling(); this.stage.shakes = o.shake; this.stage.onSound = play;
    $("#skip", root).onclick = e => { e.stopPropagation(); play("click"); this.finish("skip"); };
    $("#help", root).onclick = e => { e.stopPropagation(); play("click"); remember("story-help", this.help ? "no" : "yes"); $("#help", root).setAttribute("aria-pressed", String(this.help)); $(".film", root).classList.toggle("only", !this.help); };
    $(".film", root).onclick = e => { if ((e.target as HTMLElement).closest("[data-again]")) this.hear(true); else this.next(); };
    addEventListener("keydown", this.key, true); void this.stage.load().then(() => { if (!this.alive) return; this.next(); this.last = performance.now(); requestAnimationFrame(this.frame); });
  }
  /** English and the pronunciation are shown until the player hides them, on this device. */
  private get help() { return recall("story-help") !== "no"; }
  private key = (e: KeyboardEvent) => { if (e.ctrlKey || e.metaKey || e.altKey) return; e.stopPropagation(); if (e.code === "Escape") { e.preventDefault(); this.finish("skip"); } else if ((e.code === "Space" || e.code === "Enter" || e.code === "ArrowRight") && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); if (!e.repeat) this.next(); } };
  private frame = (now: number) => { if (!this.alive) return; const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.stage.frame(dt); requestAnimationFrame(this.frame); };
  private hear(asked = false) { const l = this.scene.lines[this.at]; if (l && (asked || hearing())) speak(l[1]); }
  private next() {
    // two quick taps do not jump over a line
    const now = performance.now(); if (now - this.since < 250) return; this.since = now;
    const l = this.scene.lines[++this.at], n = this.scene.lines.length; if (!l) { this.finish("done"); return; }
    const [who, ar, en, acts] = l, a = who ? actorOf(who) : null; this.stage.say(who, acts);
    $(".speech", this.root).innerHTML = `<div class="${a ? "" : "tells"}">${a ? `<p class="by"><bdi lang="ar">${a.ar}</bdi> ${a.name}</p>` : ""}<p class="ar" lang="ar">${ar}</p><p class="tr">${pronounce(ar)}</p><p class="en">${en}</p><p class="foot">${canSpeak() ? `<button data-again aria-label="Hear it again">${icon("sound")}</button>` : ""}<span>${this.o.note ?? ""}</span><i>${this.at + 1} / ${n}</i><button class="main">${this.at + 1 < n ? "Next" : "Go on"}</button></p></div>`; this.hear();
  }
  private finish(how: How) { if (!this.alive) return; this.alive = false; removeEventListener("keydown", this.key, true); try { speechSynthesis.cancel(); } catch { /* no voice on this device */ } this.root.querySelector(".film")?.remove(); this.end(how); }
  /** Something else needs the screen now. */
  cut() { this.finish("cut"); }
}
