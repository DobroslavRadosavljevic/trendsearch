import * as NodeServices from "@effect/platform-node/NodeServices";
import { Cause, Console, Effect, Layer, Stdio } from "effect";
import { CliOutput, Command as EffectCommand } from "effect/unstable/cli";

import { createProgram } from "./app";
import type { CreateProgramOptions } from "./app";
import { createCliConfigStore } from "./config";
import { EXIT_CODES, normalizeCliError } from "./errors";
import { isCliExitSignal } from "./exit";
import { writeErrorEnvelope } from "./output";
import type { CliIo } from "./output";

/** Options accepted by the programmatic CLI runner. */
export interface RunCliOptions {
  /** argv vector. Defaults to `process.argv`. */
  argv?: string[];
  /** Injectable stdout/stderr streams for tests or embedding. */
  io?: CliIo;
  /** Environment variables. Defaults to `process.env`. */
  env?: Record<string, string | undefined>;
  /** Stdin stream used when `--input -` is passed. */
  stdin?: NodeJS.ReadableStream;
  /** Optional client factory override, mostly for tests. */
  createClient?: CreateProgramOptions["createClient"];
  /** Optional config store override. */
  configStore?: CreateProgramOptions["configStore"];
}

const defaultIo: CliIo = {
  stderr: process.stderr,
  stdout: process.stdout,
};

const toDefaultOutputMode = (io: CliIo): "pretty" | "json" | "jsonl" =>
  io.stdout.isTTY === true ? "pretty" : "json";

const makeConsole = (io: CliIo): Console.Console => ({
  ...console,
  error: (...args) => {
    io.stderr.write(`${args.map(String).join(" ")}\n`);
  },
  info: (...args) => {
    io.stdout.write(`${args.map(String).join(" ")}\n`);
  },
  log: (...args) => {
    io.stdout.write(`${args.map(String).join(" ")}\n`);
  },
  warn: (...args) => {
    io.stderr.write(`${args.map(String).join(" ")}\n`);
  },
});

const makeCliLayer = (args: {
  argv: readonly string[];
  io: CliIo;
}): Layer.Layer<EffectCommand.Environment> =>
  Layer.mergeAll(
    NodeServices.layer,
    CliOutput.layer(CliOutput.defaultFormatter({ colors: false })),
    Layer.succeed(Console.Console, makeConsole(args.io)),
    Stdio.layerTest({ args: Effect.succeed(args.argv) }),
  );

/** Runs the `trendsearch` CLI and resolves with the process exit code. */
export const runCli = async (options: RunCliOptions = {}): Promise<number> => {
  const env = options.env ?? process.env;
  const io = options.io ?? defaultIo;

  const configStore =
    options.configStore ??
    createCliConfigStore({
      cwd: env.TRENDSEARCH_CONFIG_DIR,
    });

  const program = createProgram({
    configStore,
    createClient: options.createClient,
    env,
    io,
    stdin: options.stdin ?? process.stdin,
  });

  const argv = (options.argv ?? process.argv).slice(2);
  const runProgram = EffectCommand.run(program, {
    version: env.npm_package_version ?? "0.0.0",
  });

  const exit = await Effect.runPromiseExit(
    runProgram.pipe(Effect.provide(makeCliLayer({ argv, io }))),
  );

  if (exit._tag === "Success") {
    return EXIT_CODES.ok;
  }

  const error = Cause.squash(exit.cause);

  if (isCliExitSignal(error)) {
    return error.exitCode;
  }

  const normalized = normalizeCliError(error);
  writeErrorEnvelope({
    error: normalized,
    io,
    mode: toDefaultOutputMode(io),
  });
  return normalized.exitCode;
};

if (import.meta.main) {
  process.exitCode = await runCli();
}
