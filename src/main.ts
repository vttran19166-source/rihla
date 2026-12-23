import "@fontsource/lalezar/latin-400.css"; import "@fontsource/lalezar/latin-ext-400.css"; import "@fontsource/lalezar/arabic-400.css";
import "@fontsource/nunito/latin-700.css"; import "@fontsource/nunito/latin-800.css"; import "@fontsource/nunito/latin-ext-700.css"; import "@fontsource/noto-naskh-arabic/arabic-700.css";
import "./styles/main.css";
import { App } from "./ui/app";
const app = new App(document.getElementById("game")!);
void app.start().catch(e => { console.error(e); document.getElementById("loading")!.innerHTML = "<b>Rihla</b><span>This browser could not start the game. Please try a recent version of Chrome, Safari or Firefox.</span>"; });
if (import.meta.env.DEV) (window as unknown as { rihla: App }).rihla = app;
