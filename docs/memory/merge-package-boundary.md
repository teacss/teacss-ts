# Generic class merging lives in `@teacss/merge`

Status: accepted and implemented

## Context

Generic class joining and conflict resolution are runtime concerns independent of CSS generation. Keeping their API in Core also made the generator and Core config own preset-specific conflict behavior, while exposing more than one public home for the same generic capability.

## Decision

`@teacss/merge` is the only public generic merger. `@teacss/core/merge`, the Core root merger exports, `generator.merge`, and the Core `conflicts` / `mergePlugins` config fields are removed without compatibility forwarding.

`@teacss/preset-standard/merge` exposes the standard vocabulary's pre-bound `cn` and `createStandardMerger({ plugins })` for composing preset-specific merger metadata without exposing the internal conflict table. It remains standard-only by default.

The all-in-one `teacss` entry composes that standard merger with official preset-specific metadata, currently the canonical icon grammar from `@teacss/preset-icons/merge`. It is still not a generic merger construction API.

## Consequences

- Custom conflict metadata and merger plugins use `createMerger` and merger types from `@teacss/merge`.
- Core owns generation only and does not collect or resolve merger configuration.
- The standard preset keeps its conflict metadata local to its pre-bound `cn`.
- Presets can publish lightweight `/merge` plugins; the all-in-one entry may compose official plugins while package-specific zero-config mergers stay local to their vocabulary.
- Consumers of the removed Core surfaces must migrate imports and cannot rely on an alias or forwarding export.

## Alternatives considered

- Keep a forwarding `@teacss/core/merge` export: rejected because two public homes weaken the package boundary and prolong migration indefinitely.
- Keep `generator.merge` or merger config in Core: rejected because runtime class reconciliation is outside the generation pipeline.
