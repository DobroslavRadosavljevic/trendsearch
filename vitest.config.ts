import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    exclude: ["node_modules/**", "dist/**", ".temp/**"],
    include: ["tests/**/*.test.ts"],
    sequence: {
      concurrent: false,
    },
    setupFiles: ["./vitest.setup.ts"],
    testTimeout: 10_000,
  },
});
