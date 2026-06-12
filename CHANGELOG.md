# Changelog

## 0.2.1

### Patch Changes

- Update the development toolchain to the latest package versions and migrate Ultracite's Oxlint/Oxfmt setup to TypeScript configuration files.

## 0.2.0

### Minor Changes

- Add a native Effect API subpath at `trendsearch/effect` while keeping the main `trendsearch` entry Promise-based.
- 90f338e: Add a first-class `trendsearch` CLI that wraps all stable and experimental endpoints, with JSON/JSONL/pretty output modes, persistent CLI config commands, interactive wizard flow, and shell completion generation.
- 30e9322: Implement trendsearch v1 SDK architecture with strict schema validation, modern `createClient` API, full stable Google Trends endpoint coverage, experimental batchexecute + picker endpoints, deterministic fixture-based contracts, live smoke tests, and migration/docs updates.
- 30e9322: Stabilize live endpoint support and API surface:
  - Add stable root `trendingNow` and `trendingArticles` methods (with experimental aliases preserved).
  - Fix picker paths to `/trends/api/explore/pickers/*`.
  - Broaden related topic value typing to `number | string`.
  - Improve RPC schema-validation consistency and expand live/contract coverage.

- Add `experimental.trendingRss` for the live Google Trends `/trending/rss` feed.
- 05c9b24: Add a new experimental endpoint family for undocumented Google Trends routes:
  - `experimental.interestOverTimeMultirange`
  - CSV variants: `interestOverTimeCsv`, `interestOverTimeMultirangeCsv`, `interestByRegionCsv`, `relatedQueriesCsv`, `relatedTopicsCsv`

  Also harden transport behavior by auto-populating `accept-language` from `hl` when missing and improving `401/429` diagnostics, with expanded CLI/docs/test coverage.

- 0931687: Initial trendsearch package: Google Trends API fetching library for Node.js and Bun.
  Introduces the ESM-only package, typed endpoint helpers, and CLI-oriented project structure.

### Patch Changes

- b115b04: Migrate validation, transport resilience, and CLI config internals to Effect v4 beta.
  - Replace Zod schemas with Effect Schema and export `Schema` for callers that validate against package schemas.
  - Replace `p-retry`, `p-queue`, and `conf` with Effect-powered retry, rate limiting, HTTP, and JSON config internals.
  - Replace Bun's test runner with Vitest plus `@effect/vitest`, expand edge-case coverage, and add detailed JSDoc to exported APIs.
  - Remove lint-staged usage and harden experimental batchexecute request serialization.

All notable changes to this project will be documented in this file.

This project uses [Changesets](https://github.com/changesets/changesets) to
manage versioning and changelog entries.

## [0.0.1] - 2026-02-14

### Added

- Initial `trendsearch` release.
- ESM-only TypeScript package starter with Bun-first tooling.
