# Rihla (رِحْلَة, "journey")

A halal action role-playing game in the drawn style of Qal'a Defense: real-time fights, loot, 30 maps in five regions, five leaders. Fun comes first; every map also teaches a few words of Arabic. Alone, or with up to six players.

- **Play while developing:** `npm install`, then `npm run dev`
- **Check everything** (types, tests, build): `npm run check`
- **Play together on this computer** (page and party server): `npm run together`
- **Put it online:** everything that is merged into `main` goes live by itself. Cloudflare (Workers Builds) runs `npm run check` and then `npx wrangler deploy`; when a check fails, the old version stays. By hand: `npx wrangler login`, then `npm run deploy`. The free plan is enough.
- **Measure how hard the game is:** `npm run balance`

Node 22 or newer. TypeScript, Vite, PixiJS for the world, plain HTML and CSS for the windows. Playing online needs an account (name and password), which also keeps the save. `npm run dev` has no server, so it has no accounts and the save stays on the device; use `npm run together` to try accounts.

| Document | What it answers |
|---|---|
| [docs/VISION.md](docs/VISION.md) | What the game is, and the content rules that are never broken |
| [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) | Every rule as the game has it now |
| [docs/ROADMAP.md](docs/ROADMAP.md) | What comes next, in which order, and when a step is done |
| [docs/ART_GUIDE.md](docs/ART_GUIDE.md) | The style, where every picture comes from, how to add one |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the code is divided, and how to add a map, raider, item or hero |
| [docs/BALANCE.md](docs/BALANCE.md) | The measured difficulty |
| [CHANGELOG.md](CHANGELOG.md) | What changed |
| [CLAUDE.md](CLAUDE.md) | Working rules for Claude Code |
