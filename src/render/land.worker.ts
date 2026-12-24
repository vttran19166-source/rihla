import { Ground } from "./ground";
import type { LandOrder } from "./land";

/** Draws parts of the land beside the game, so that walking never waits for them. */
let ground: Ground | null = null, run = -1;
self.onmessage = (e: MessageEvent<LandOrder>) => {
  const m = e.data; if (m.k === "map") { ground = new Ground(m.map, m.theme, m.around); run = m.run; return; }
  if (!ground || m.run !== run) return; const picture = (ground.draw(m.x, m.y, m.scale) as OffscreenCanvas).transferToImageBitmap();
  (self as unknown as { postMessage(m: unknown, move: Transferable[]): void }).postMessage({ run, x: m.x, y: m.y, picture }, [picture]);
};
