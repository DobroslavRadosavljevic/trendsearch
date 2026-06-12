import type { Command as EffectCommand } from "effect/unstable/cli";

import type {
  CreateClientConfig,
  TrendSearchClient,
} from "../../client/public-types";
import type { CliConfigStore } from "../config";
import type { CliIo } from "../output";

/** Runtime services injected into every CLI command handler. */
export interface CreateProgramOptions {
  /** Output streams used by command handlers and tests. */
  io: CliIo;
  /** Environment variables used for config precedence and version metadata. */
  env: Record<string, string | undefined>;
  /** Persisted CLI defaults store. */
  configStore: CliConfigStore;
  /** Stdin stream used when `--input -` is passed. */
  stdin: NodeJS.ReadableStream;
  /** Optional client factory override, mostly for tests. */
  createClient?: (config?: CreateClientConfig) => TrendSearchClient;
}

/** Effect CLI command tree returned by `createProgram`. */
export type TrendsearchCommand = EffectCommand.Command<
  "trendsearch",
  unknown,
  unknown,
  unknown,
  never
>;

/** Lazily resolves the root command shared flags inside subcommand handlers. */
export type RootCommand = EffectCommand.Command<
  "trendsearch",
  unknown,
  unknown,
  unknown,
  never
>;
