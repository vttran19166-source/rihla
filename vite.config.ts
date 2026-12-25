import { defineConfig } from "vitest/config";
import { translated } from "./tools/texts.ts";
export default defineConfig({ base: "./", plugins: [translated()], build: { chunkSizeWarningLimit: 1200 }, test: { include: ["tests/**/*.test.ts"] } });
