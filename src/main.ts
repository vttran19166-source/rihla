import "@fontsource/lalezar/latin-400.css"; import "@fontsource/lalezar/latin-ext-400.css"; import "@fontsource/lalezar/arabic-400.css";
import "@fontsource/nunito/latin-700.css"; import "@fontsource/nunito/latin-800.css"; import "@fontsource/nunito/latin-ext-700.css"; import "@fontsource/noto-naskh-arabic/arabic-700.css";
import "./styles/main.css";
import { loadLanguage } from "./platform/language";
import { partMissing } from "./platform/startup";
// startFailed and startWorked are in index.html, so that they also work when this file does not arrive
const page = window as unknown as { startFailed(why: unknown, missing: boolean): void };
/** The game itself comes after the language: its texts are made while it loads. */
async function begin() {
  await loadLanguage(); const { App } = await import("./ui/app"), app = new App(document.getElementById("game")!);
  if (import.meta.env.DEV) (window as unknown as { rihla: typeof app }).rihla = app; await app.start();
}
void begin().catch(e => { console.error(e); page.startFailed(e, partMissing(e)); });
