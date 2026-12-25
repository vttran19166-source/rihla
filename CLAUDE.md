# Working on Rihla

- Read `docs/VISION.md` first. Its content rules are never broken, also not in names, sounds or effects.
- Work on the current milestone in `docs/ROADMAP.md`. Fun before size: do not add content to something that does not feel good yet.
- Run `npm run check` before every commit.
- `src/core` stays free of screen and browser code. Rules get a test.
- Balance numbers live in `src/content/balance.ts` and `src/content/`. After changing them run `npm run balance` and update `docs/BALANCE.md`.
- A changed rule also changes `docs/GAME_DESIGN.md` and `CHANGELOG.md`.
- Never break saves: see "Saves" in `docs/ARCHITECTURE.md`.
- Do not draw new characters or faces in code: use the pictures of the style source, or describe what is needed in `docs/ART_GUIDE.md`. Armor, weapons and the bodies that wear them are drawn in code (`src/render/armor.ts`), with the heads from the style source.
- Look at the result in a browser at 360 px, 390 px and desktop width; touch targets at least 44 px, text at least 13 px.
- Plain English in the game. Arabic with vowel marks.
- Every new or changed English text also needs French, Spanish, Dutch, Chinese, Turkish and Urdu in `src/lang/`: run `npm run texts` to see what is missing ("Languages" in `docs/ARCHITECTURE.md`). The content rules hold in every language.
