import { describe, expect, it } from "@effect/vitest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  createCliConfigStore,
  normalizeStoredConfigValue,
  resolveGlobalOptions,
  toCreateClientConfig,
} from "../../src/cli/config";
import { runCli } from "../../src/cli/main";
import { createMemoryIo, createMemoryStore } from "./helpers";

describe("cli config precedence", () => {
  it("applies precedence: flags > env > persisted > defaults", () => {
    const store = createMemoryStore({
      output: "pretty",
      spinner: true,
      timeoutMs: 1000,
    });

    const resolved = resolveGlobalOptions({
      flags: {
        output: "json",
      },
      env: {
        TRENDSEARCH_OUTPUT: "jsonl",
        TRENDSEARCH_SPINNER: "false",
        TRENDSEARCH_TIMEOUT_MS: "2000",
      },
      store,
      stdoutIsTty: true,
    });

    expect(resolved.output).toBe("json");
    expect(resolved.spinner).toBe(false);
    expect(resolved.timeoutMs).toBe(2000);
  });

  it("falls back to non-tty default output=json", () => {
    const resolved = resolveGlobalOptions({
      flags: {},
      env: {},
      store: createMemoryStore(),
      stdoutIsTty: false,
    });

    expect(resolved.output).toBe("json");
    expect(resolved.spinner).toBe(true);
  });

  it("maps resolved options to createClient config", () => {
    const resolved = resolveGlobalOptions({
      flags: {
        baseUrl: "https://example.com",
        timeoutMs: 800,
        hl: "en-US",
        tz: 120,
        maxRetries: 3,
        retryBaseDelayMs: 100,
        retryMaxDelayMs: 500,
        maxConcurrent: 2,
        minDelayMs: 250,
        userAgent: "trendsearch-test",
      },
      env: {},
      store: createMemoryStore(),
      stdoutIsTty: false,
    });

    const config = toCreateClientConfig(resolved);

    expect(config.baseUrl).toBe("https://example.com");
    expect(config.timeoutMs).toBe(800);
    expect(config.hl).toBe("en-US");
    expect(config.tz).toBe(120);
    expect(config.userAgent).toBe("trendsearch-test");
    expect(config.retries?.maxRetries).toBe(3);
    expect(config.retries?.baseDelayMs).toBe(100);
    expect(config.retries?.maxDelayMs).toBe(500);
    expect(config.rateLimit?.maxConcurrent).toBe(2);
    expect(config.rateLimit?.minDelayMs).toBe(250);
  });

  it("persists, deletes, and clears JSON config values on disk", async () => {
    const dir = await mkdtemp(join(tmpdir(), "trendsearch-config-"));

    try {
      const first = createCliConfigStore({ cwd: dir });
      first.set("output", "json");
      first.set("timeoutMs", 1000);

      const second = createCliConfigStore({ cwd: dir });
      expect(second.get("output")).toBe("json");
      expect(second.get("timeoutMs")).toBe(1000);

      second.delete("output");
      const third = createCliConfigStore({ cwd: dir });
      expect(third.get("output")).toBeUndefined();
      expect(third.get("timeoutMs")).toBe(1000);

      third.clear();
      expect(createCliConfigStore({ cwd: dir }).all()).toEqual({});
    } finally {
      await rm(dir, { force: true, recursive: true });
    }
  });

  it("normalizes persisted config values before storing", () => {
    expect(
      normalizeStoredConfigValue({ key: "timeoutMs", value: "1000" })
    ).toBe(1000);
    expect(normalizeStoredConfigValue({ key: "spinner", value: "false" })).toBe(
      false
    );
    expect(normalizeStoredConfigValue({ key: "output", value: "jsonl" })).toBe(
      "jsonl"
    );
  });

  it("rejects invalid persisted config values", () => {
    expect(() =>
      normalizeStoredConfigValue({ key: "output", value: "bad" })
    ).toThrow("Invalid config value");
    expect(() =>
      normalizeStoredConfigValue({ key: "unknown", value: "x" })
    ).toThrow("Unsupported config key");
  });

  it("rejects invalid config set commands", async () => {
    const { io, stdout } = createMemoryIo({ stdoutIsTTY: false });
    const store = createMemoryStore();

    const exitCode = await runCli({
      argv: [
        "node",
        "trendsearch",
        "config",
        "set",
        "output",
        "bad",
        "--output",
        "json",
      ],
      io,
      env: {},
      configStore: store,
    });

    expect(exitCode).toBe(2);
    expect(store.get("output")).toBeUndefined();
    expect(JSON.parse(stdout.read())).toMatchObject({
      ok: false,
      error: {
        code: "USAGE_ERROR",
      },
    });
  });
});
