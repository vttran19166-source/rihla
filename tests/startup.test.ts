import { expect, test } from "vitest";
import { partMissing } from "../src/platform/startup";
test("a file that did not arrive is told apart from a fault in the game", () => {
  for (const m of ["Failed to fetch dynamically imported module: https://x/assets/WebGLRenderer-1.js", "error loading dynamically imported module: https://x/a.js", "Importing a module script failed.", "Unable to preload CSS for /assets/a.css"]) expect(partMissing(new TypeError(m))).toBe(true);
  expect(partMissing(Object.assign(new Error("The source image cannot be decoded."), { name: "EncodingError" }))).toBe(true);
  for (const e of [new TypeError("Cannot read properties of null (reading 'precision')"), "text", null, undefined]) expect(partMissing(e)).toBe(false);
});
