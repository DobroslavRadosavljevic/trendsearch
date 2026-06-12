import { Effect } from "effect";
import { Argument, Command as EffectCommand, Flag } from "effect/unstable/cli";

import type { CliConfigStore, GlobalFlagOptions } from "../config";
import type { CliIo } from "../output";
import type { RootCommand } from "./root";

import { normalizeStoredConfigValue, resolveGlobalOptions } from "../config";
import { normalizeCliError } from "../errors";
import { createCliExitSignal } from "../exit";
import { writeArbitraryOutput, writeErrorEnvelope } from "../output";
import { promiseHandler } from "./effect";
import { parseJsonInput } from "./payload";

const safeConfigAction = async (args: {
  io: CliIo;
  env: Record<string, string | undefined>;
  store: CliConfigStore;
  options: Record<string, unknown>;
  task: () => unknown | Promise<unknown>;
}): Promise<void> => {
  const resolved = resolveGlobalOptions({
    env: args.env,
    flags: {
      output: args.options.output as GlobalFlagOptions["output"],
    },
    stdoutIsTty: args.io.stdout.isTTY === true,
    store: args.store,
  });

  try {
    const payload = await args.task();
    writeArbitraryOutput({
      io: args.io,
      mode: resolved.output,
      payload,
    });
  } catch (error) {
    const normalized = normalizeCliError(error);
    writeErrorEnvelope({
      error: normalized,
      io: args.io,
      mode: resolved.output,
    });
    throw createCliExitSignal(normalized.exitCode);
  }
};

/** Creates commands for reading and writing persisted CLI defaults. */
export const makeConfigCommands = (args: {
  rootCommand: RootCommand;
  io: CliIo;
  env: Record<string, string | undefined>;
  store: CliConfigStore;
}) => {
  const get = EffectCommand.make("get", { key: Argument.string("key") }, (config) =>
    Effect.gen(function* runGetConfig() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(() =>
        safeConfigAction({
          env: args.env,
          io: args.io,
          options: { ...root, ...config },
          store: args.store,
          task: () => ({
            key: config.key,
            value: args.store.get(config.key),
          }),
        }),
      );
    }),
  ).pipe(EffectCommand.withDescription("Get a persisted config value."));

  const set = EffectCommand.make(
    "set",
    {
      json: Flag.boolean("json").pipe(
        Flag.withDescription("Parse value as JSON."),
        Flag.withDefault(false),
      ),
      key: Argument.string("key"),
      value: Argument.string("value"),
    },
    (config) =>
      Effect.gen(function* runSetConfig() {
        const root = yield* args.rootCommand;
        yield* promiseHandler(() =>
          safeConfigAction({
            env: args.env,
            io: args.io,
            options: { ...root, ...config },
            store: args.store,
            task: () => {
              const parsed = config.json ? parseJsonInput(config.value) : config.value;
              args.store.set(
                config.key,
                normalizeStoredConfigValue({
                  key: config.key,
                  value: parsed,
                }),
              );
              return { key: config.key, value: args.store.get(config.key) };
            },
          }),
        );
      }),
  ).pipe(EffectCommand.withDescription("Persist a config value."));

  const unset = EffectCommand.make("unset", { key: Argument.string("key") }, (config) =>
    Effect.gen(function* runUnsetConfig() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(() =>
        safeConfigAction({
          env: args.env,
          io: args.io,
          options: { ...root, ...config },
          store: args.store,
          task: () => {
            args.store.delete(config.key);
            return { key: config.key, removed: true };
          },
        }),
      );
    }),
  ).pipe(EffectCommand.withDescription("Delete a persisted config value."));

  const list = EffectCommand.make("list", {}, (config) =>
    Effect.gen(function* runListConfig() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(() =>
        safeConfigAction({
          env: args.env,
          io: args.io,
          options: { ...root, ...config },
          store: args.store,
          task: () => args.store.all(),
        }),
      );
    }),
  ).pipe(EffectCommand.withDescription("List all persisted config values."));

  const reset = EffectCommand.make("reset", {}, (config) =>
    Effect.gen(function* runResetConfig() {
      const root = yield* args.rootCommand;
      yield* promiseHandler(() =>
        safeConfigAction({
          env: args.env,
          io: args.io,
          options: { ...root, ...config },
          store: args.store,
          task: () => {
            args.store.clear();
            return { reset: true };
          },
        }),
      );
    }),
  ).pipe(EffectCommand.withDescription("Clear all persisted config values."));

  return EffectCommand.make("config").pipe(
    EffectCommand.withDescription("Manage persisted CLI defaults."),
    EffectCommand.withSubcommands([get, set, unset, list, reset]),
  );
};
