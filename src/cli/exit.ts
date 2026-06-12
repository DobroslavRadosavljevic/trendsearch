import { Data } from "effect";

import type { ExitCode } from "./errors";

/** Internal signal used to short-circuit CLI action execution with a code. */
export class CliExitSignal extends Data.TaggedClass("CliExitSignal")<{
  /** Process exit code associated with the already-rendered error. */
  readonly exitCode: ExitCode;
}> {}

/** Creates an internal CLI exit signal. */
export const createCliExitSignal = (exitCode: ExitCode): CliExitSignal =>
  new CliExitSignal({ exitCode });

/** Checks whether an unknown value is an internal CLI exit signal. */
export const isCliExitSignal = (value: unknown): value is CliExitSignal =>
  typeof value === "object" &&
  value !== null &&
  (value as { _tag?: unknown })._tag === "CliExitSignal";
