/** Builds the game as three plain files (index.html, game.js, pictures.js) for a host without a server. There are no accounts there; the save stays on the device.
 *  Usage: node tools/build-page.mjs <output folder> */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "vite";
const out = process.argv[2]; if (!out) throw new Error("Give an output folder");
const { output } = await build({ configFile: false, logLevel: "error", base: "./", define: { "import.meta.env.VITE_ALONE": '"1"' }, publicDir: false, build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, rolldownOptions: { output: { codeSplitting: false } } } });
const js = output.filter(o => o.type === "chunk"), css = output.filter(o => o.fileName.endsWith(".css")).map(o => o.source).join("\n");
if (js.length !== 1) throw new Error("Expected one script");
const pictures = Object.fromEntries(readdirSync("public/art").map(f => [f.replace(".webp", ""), `data:image/webp;base64,${readFileSync(`public/art/${f}`, "base64")}`]));
const about = "Rihla is an action role-playing game in the browser: walk through 30 drawn maps seen from above, fight raiding fruit and vegetables in real time, dodge, collect equipment and improve your hero. Five classes with fifteen types of weapons, companions that fight along, merging of items and companions, nine places for equipment that is all visible on the hero, eight armor styles with set bonuses, looks and colours to choose, five regions, five leaders. Very rare legendary finds. Every map teaches Arabic words with pictures, asked at the gate. Right-click to walk and attack, or play by touch.";
const page = readFileSync("index.html", "utf8").replace("</title>", `</title>\n<meta name="claude:search" content="${about}">`).replace("</head>", '<link rel="stylesheet" href="./game.css">\n</head>').replace(/<script type="module".*<\/script>/, '<script src="./pictures.js"></script>\n<script type="module" src="./game.js"></script>');
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/index.html`, page); writeFileSync(`${out}/game.js`, js[0].code); writeFileSync(`${out}/game.css`, css); writeFileSync(`${out}/pictures.js`, `window.PICTURES = {\n${Object.entries(pictures).map(([k, v]) => `"${k}": "${v}"`).join(",\n")}\n};\n`);
console.log("ok", [js[0].code, css, JSON.stringify(pictures)].map(x => `${Math.round(x.length / 1024)} KB`).join(", "));
