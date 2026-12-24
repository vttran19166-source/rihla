import "@fontsource/lalezar/latin-400.css"; import "@fontsource/lalezar/latin-ext-400.css"; import "@fontsource/lalezar/arabic-400.css";
import "@fontsource/nunito/latin-700.css"; import "@fontsource/nunito/latin-800.css"; import "@fontsource/nunito/latin-ext-700.css"; import "@fontsource/noto-naskh-arabic/arabic-700.css";
import "./styles/main.css";
import { App } from "./ui/app";
import { partMissing } from "./platform/startup";
const app = new App(document.getElementById("game")!);
// startFailed and startWorked are in index.html, so that they also work when this file does not arrive
const page = window as unknown as { startFailed(why: unknown, missing: boolean): void };
void app.start().catch(e => { console.error(e); page.startFailed(e, partMissing(e)); });
if (import.meta.env.DEV) (window as unknown as { rihla: App }).rihla = app;
