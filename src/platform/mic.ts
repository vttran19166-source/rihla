/** The microphone itself, for browsers that do not understand Arabic: the sound goes to the game on this device and nowhere else. */
import { Ear, Slower } from "../core/ear";
const TAP = `registerProcessor("tap", class extends AudioWorkletProcessor { process(i) { const c = i[0] && i[0][0]; if (c) this.port.postMessage(c.slice()); return true; } });`;
export const hasMic = () => window.isSecureContext && !!navigator.mediaDevices?.getUserMedia && "AudioContext" in window;
/** Opens the microphone until something was said. Has to be called from a touch. done: the sound, null when nothing came, or the name of the error. Gives a way to stop. */
export function record(o: { open: () => void; level: (n: number) => void; done: (sound: Float32Array | null, error?: string) => void }): () => void {
  // made at once: an iPhone only lets sound begin with the touch itself
  const ctx = new AudioContext(); let stream: MediaStream | null = null, over = false, url = "";
  const close = () => { over = true; stream?.getTracks().forEach(t => t.stop()); if (url) URL.revokeObjectURL(url); void ctx.close().catch(() => 0); };
  const end = (sound: Float32Array | null, error?: string) => { if (over) return; close(); o.done(sound, error); };
  void (async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (over) { s.getTracks().forEach(t => t.stop()); return; } stream = s;
      if (ctx.state !== "running") await ctx.resume(); const from = ctx.createMediaStreamSource(s), ear = new Ear(), slower = new Slower(ctx.sampleRate);
      const hear = (x: Float32Array) => { if (over) return; const how = ear.add(slower.add(x)); o.level(ear.level); if (how === "end") end(ear.take()); else if (how === "quiet") end(null); };
      let tap: AudioNode;
      if (ctx.audioWorklet) { url = URL.createObjectURL(new Blob([TAP], { type: "text/javascript" })); await ctx.audioWorklet.addModule(url); if (over) return; const t = new AudioWorkletNode(ctx, "tap"); t.port.onmessage = e => hear(e.data as Float32Array); tap = t; }
      else { const t = ctx.createScriptProcessor(4096, 1, 1); t.onaudioprocess = e => hear(e.inputBuffer.getChannelData(0).slice()); tap = t; }
      // it plays nothing, but only what leads to the speaker is worked out
      from.connect(tap); tap.connect(ctx.destination); s.getAudioTracks()[0]?.addEventListener("ended", () => end(null, "ended")); o.open();
    } catch (e) { end(null, e instanceof DOMException || e instanceof Error ? e.name : "unknown"); }
  })();
  return close;
}
