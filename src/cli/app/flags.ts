import { Option } from "effect";
import { Flag } from "effect/unstable/cli";

import type { GlobalFlagOptions } from "../config";

import { globalOptions } from "../commands";
import type { CliOptionDefinition } from "../commands";
import { CliUsageError } from "../errors";

const optionToUndefined = <A>(value: Option.Option<A>): A | undefined =>
  Option.isSome(value) ? value.value : undefined;

const toStringArray = (value: string): string[] =>
  value
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

const toCliFlagName = (flags: string): string =>
  flags
    .split(/[ ,|]+/u)
    .find((part) => part.startsWith("--"))
    ?.replace(/^--(?:no-)?/u, "")
    .replaceAll(/-(?<char>[a-z])/gu, (_, char: string) => char.toUpperCase()) ?? "";

const toConfigKey = (option: CliOptionDefinition): string =>
  option.key || toCliFlagName(option.flags);

const makeOptionFlag = (option: CliOptionDefinition) => {
  const name = option.flags.match(/--(?:no-)?(?<name>[a-z0-9-]+)/u)?.[1] ?? option.key;
  const withMetadata = <A>(flag: Flag.Flag<A>) =>
    flag.pipe(Flag.withDescription(option.description));

  switch (option.type) {
    case "boolean": {
      return withMetadata(Flag.boolean(name));
    }
    case "number": {
      return withMetadata(Flag.integer(name).pipe(Flag.optional, Flag.map(optionToUndefined)));
    }
    case "string-array": {
      return withMetadata(
        Flag.string(name).pipe(
          Flag.optional,
          Flag.map((value) => (Option.isSome(value) ? toStringArray(value.value) : [])),
        ),
      );
    }
    case "string-array-raw": {
      return withMetadata(
        Flag.string(name).pipe(
          Flag.optional,
          Flag.map((value) => (Option.isSome(value) ? [value.value] : [])),
        ),
      );
    }
    case "string": {
      if (option.choices && option.choices.length > 0) {
        return withMetadata(
          Flag.choice(name, option.choices).pipe(Flag.optional, Flag.map(optionToUndefined)),
        );
      }
      return withMetadata(Flag.string(name).pipe(Flag.optional, Flag.map(optionToUndefined)));
    }
    default: {
      throw new CliUsageError({
        details: { option },
        message: `Unsupported CLI option type: ${option.type}`,
      });
    }
  }
};

/** Builds Effect CLI flag config from manifest option metadata. */
export const makeOptionConfig = (
  options: readonly CliOptionDefinition[],
): Record<string, ReturnType<typeof makeOptionFlag>> =>
  Object.fromEntries(options.map((option) => [toConfigKey(option), makeOptionFlag(option)]));

/** Shared endpoint/wizard global flag config. */
export const globalFlagConfig = makeOptionConfig(globalOptions);

/** Output-only flag config for config subcommands. */
export const outputFlagConfig = makeOptionConfig([globalOptions[0]]);

/** Extracts global option values from parsed Effect CLI config. */
export const extractGlobalFlags = (options: Record<string, unknown>): GlobalFlagOptions => ({
  baseUrl: options.baseUrl as GlobalFlagOptions["baseUrl"],
  hl: options.hl as GlobalFlagOptions["hl"],
  input: options.input as GlobalFlagOptions["input"],
  maxConcurrent: options.maxConcurrent as GlobalFlagOptions["maxConcurrent"],
  maxRetries: options.maxRetries as GlobalFlagOptions["maxRetries"],
  minDelayMs: options.minDelayMs as GlobalFlagOptions["minDelayMs"],
  output: options.output as GlobalFlagOptions["output"],
  raw: options.raw as GlobalFlagOptions["raw"],
  retryBaseDelayMs: options.retryBaseDelayMs as GlobalFlagOptions["retryBaseDelayMs"],
  retryMaxDelayMs: options.retryMaxDelayMs as GlobalFlagOptions["retryMaxDelayMs"],
  spinner: options.spinner as GlobalFlagOptions["spinner"],
  timeoutMs: options.timeoutMs as GlobalFlagOptions["timeoutMs"],
  tz: options.tz as GlobalFlagOptions["tz"],
  userAgent: options.userAgent as GlobalFlagOptions["userAgent"],
});
