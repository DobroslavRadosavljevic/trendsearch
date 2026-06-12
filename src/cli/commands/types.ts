import type { Schema } from "effect";

import type {
  EndpointDebugOptions,
  TrendSearchClient,
} from "../../client/public-types";

/** Input available to a CLI endpoint request builder. */
export interface BuildRequestContext {
  /** Positional command arguments after Effect CLI parsing. */
  positionals: unknown[];
  /** Parsed flag values keyed by option id. */
  options: Record<string, unknown>;
}

/** Runtime definition for one endpoint-backed CLI command. */
export interface EndpointCommandDefinition {
  /** Stable endpoint id used in output envelopes. */
  id: string;
  /** Command path segments. */
  path: string[];
  /** Short help summary. */
  summary: string;
  /** Request schema used before invoking the client. */
  requestSchema: Schema.Decoder<unknown>;
  /** Endpoint-specific flags. */
  options: CliOptionDefinition[];
  /** Endpoint-specific positional arguments. */
  args: CliArgumentDefinition[];
  /** Converts parsed CLI input into a request object. */
  buildRequest: (ctx: BuildRequestContext) => unknown;
  /** Invokes the matching client method. */
  invoke: (
    client: TrendSearchClient,
    request: unknown,
    debug: EndpointDebugOptions
  ) => Promise<unknown>;
}

/** Supported CLI option metadata used to generate Effect flags. */
export interface CliOptionDefinition {
  /** Parsed option key. */
  key: string;
  /** User-facing flag syntax. */
  flags: string;
  /** Help text. */
  description: string;
  /** Primitive parser kind. */
  type: "string" | "number" | "boolean" | "string-array" | "string-array-raw";
  /** Optional accepted string choices. */
  choices?: readonly string[];
}

/** Positional CLI argument metadata. */
export interface CliArgumentDefinition {
  /** User-facing argument label. */
  label: string;
  /** Help text. */
  description: string;
}
