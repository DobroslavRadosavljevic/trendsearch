import { describe, expect, it } from "@effect/vitest";

import { runCli } from "../../src/cli/main";
import { createMemoryIo, createMemoryStore } from "./helpers";

describe("cli completions", () => {
  it("generates native Effect completion scripts for supported shells", async () => {
    await Promise.all(
      (["bash", "zsh", "fish", "sh"] as const).map(async (shell) => {
        const { io, stdout } = createMemoryIo({ stdoutIsTTY: false });

        const exitCode = await runCli({
          argv: ["node", "trendsearch", "--completions", shell],
          configStore: createMemoryStore(),
          env: {},
          io,
        });

        expect(exitCode).toBe(0);
        const output = stdout.read();
        expect(output).toContain(`###-begin-trendsearch-completions-###`);
        expect(output).toContain("autocomplete");
        expect(output).toContain("experimental");
      }),
    );
  });

  it("rejects unsupported completion shells", async () => {
    const { io, stdout } = createMemoryIo({ stdoutIsTTY: false });

    const exitCode = await runCli({
      argv: ["node", "trendsearch", "--completions", "powershell"],
      configStore: createMemoryStore(),
      env: {},
      io,
    });

    expect(exitCode).toBe(2);
    const payload = JSON.parse(stdout.read()) as {
      ok: boolean;
      error: { code: string; exitCode: number; message: string };
    };
    expect(payload.ok).toBe(false);
    expect(payload.error.code).toBe("USAGE_ERROR");
    expect(payload.error.exitCode).toBe(2);
    expect(payload.error.message).toContain("powershell");
  });
});
