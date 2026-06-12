import { Context, Effect, Layer } from "effect";

import type {
  EndpointUnavailableError,
  RateLimitError,
  SchemaValidationError,
  TransportError,
} from "../errors";
import type { CreateClientConfig, TrendSearchClient } from "./public-types";

import { isTrendSearchError, UnexpectedResponseError } from "../errors";
import { createClient as createPromiseClient } from "./create-client";

/** Concrete tagged error union emitted by the native Effect API. */
export type TrendSearchFailure =
  | EndpointUnavailableError
  | RateLimitError
  | SchemaValidationError
  | TransportError
  | UnexpectedResponseError;

type EffectClientNamespace<TNamespace> = {
  readonly [TKey in keyof TNamespace]: TNamespace[TKey] extends (
    ...args: infer TArgs
  ) => Promise<infer TOutput>
    ? (...args: TArgs) => Effect.Effect<TOutput, TrendSearchFailure>
    : TNamespace[TKey] extends object
      ? EffectClientNamespace<TNamespace[TKey]>
      : never;
};

/** Native Effect client with the same endpoint surface as `TrendSearchClient`. */
export type EffectTrendSearchClient = EffectClientNamespace<TrendSearchClient>;

type PromiseClientNamespace = Record<string, unknown>;

const toEffectError = (
  endpoint: string,
  error: unknown
): TrendSearchFailure => {
  if (isTrendSearchError(error)) {
    return error as TrendSearchFailure;
  }

  return new UnexpectedResponseError({
    endpoint,
    message:
      error instanceof Error
        ? error.message
        : `Unexpected failure in ${endpoint}.`,
    cause: error,
  });
};

const wrapEndpoint =
  <TInput, TOptions, TOutput>(
    endpoint: string,
    run: (input: TInput, options?: TOptions) => Promise<TOutput>
  ): ((
    input: TInput,
    options?: TOptions
  ) => Effect.Effect<TOutput, TrendSearchFailure>) =>
  (input: TInput, options?: TOptions) =>
    Effect.tryPromise({
      try: () => run(input, options),
      catch: (error) => toEffectError(endpoint, error),
    });

const mapPromiseClient = (
  namespace: PromiseClientNamespace,
  path: readonly string[] = []
): PromiseClientNamespace =>
  Object.fromEntries(
    Object.entries(namespace).map(([key, value]) => {
      const nextPath = [...path, key];
      if (typeof value === "function") {
        return [
          key,
          wrapEndpoint(
            nextPath.join("."),
            value as (input: unknown, options?: unknown) => Promise<unknown>
          ),
        ];
      }

      if (value && typeof value === "object") {
        return [
          key,
          mapPromiseClient(value as PromiseClientNamespace, nextPath),
        ];
      }

      return [key, value];
    })
  );

const createEffectClientFromPromiseClient = (
  client: TrendSearchClient
): EffectTrendSearchClient =>
  mapPromiseClient(
    client as unknown as PromiseClientNamespace
  ) as EffectTrendSearchClient;

/**
 * Creates a TrendSearch client whose endpoint methods return native Effects.
 *
 * The endpoint surface mirrors the Promise client, but calls are lazy and can
 * be composed with `Effect.gen`, `Effect.catchTag`, `Effect.retry`, layers, and
 * other Effect v4 primitives before the caller runs them.
 */
export const createEffectClient = (
  config: CreateClientConfig = {}
): EffectTrendSearchClient =>
  createEffectClientFromPromiseClient(createPromiseClient(config));

/** Context service tag for injecting a native TrendSearch Effect client. */
export class TrendSearch extends Context.Service<
  TrendSearch,
  EffectTrendSearchClient
>()("trendsearch/TrendSearch") {
  /** Primary Effect v4 layer constructor for a native TrendSearch client. */
  static readonly layer = (
    config: CreateClientConfig = {}
  ): Layer.Layer<TrendSearch> =>
    Layer.succeed(this, createEffectClient(config));
}

/** Creates an Effect layer that provides a native TrendSearch client service. */
export const TrendSearchLive = (
  config: CreateClientConfig = {}
): Layer.Layer<TrendSearch> => TrendSearch.layer(config);
