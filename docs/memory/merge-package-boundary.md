# Generic class merging lives in `@teacss/merge`

Status: accepted and implemented

## Context

Generic class joining and conflict resolution are runtime concerns independent of CSS generation. Keeping their API in Core also made the generator and Core config own preset-specific conflict behavior, while exposing more than one public home for the same generic capability.

## Decision

`@teacss/merge` is the only public generic merger. `@teacss/core/merge`, the Core root merger exports, `generator.merge`, and the Core `conflicts` / `mergePlugins` config fields are removed without compatibility forwarding.

`teacss` and `@teacss/preset-standard/merge` continue to expose the standard vocabulary's pre-bound `cn`; they are not generic merger construction APIs.

## Consequences

- Custom conflict metadata and merger plugins use `createMerger` and merger types from `@teacss/merge`.
- Core owns generation only and does not collect or resolve merger configuration.
- The standard preset keeps its conflict metadata local to its pre-bound `cn`.
- Consumers of the removed Core surfaces must migrate imports and cannot rely on an alias or forwarding export.

## Alternatives considered

- Keep a forwarding `@teacss/core/merge` export: rejected because two public homes weaken the package boundary and prolong migration indefinitely.
- Keep `generator.merge` or merger config in Core: rejected because runtime class reconciliation is outside the generation pipeline.
