import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    cli: "src/cli/main.ts",
    effect: "src/effect.ts",
    index: "src/index.ts",
  },
  // Keep package contract explicit in package.json instead of auto-mutating it.
  exports: false,
});
