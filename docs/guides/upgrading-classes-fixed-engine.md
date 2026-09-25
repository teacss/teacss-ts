# Upgrade to the fixed Classes engine

This is a breaking runtime API migration after 0.6.0. The fixed engine keeps the
previous default `teacss.cn` / `teacss.recipe` behavior; it does not promise the
same output for removed generic, Standard-only, Icons-only, or custom mergers.
An actual release must use a new shared minor version. This guide does not
publish packages or change the repository version.

## Replace runtime imports

```ts
import { cn, recipe, omitAttributes } from "teacss";
// The same function objects are available from "@teacss/classes".
```

| Removed API | Required change |
| --- | --- |
| `createMerger` | Import fixed `cn`; remove conflicts, plugins, overlap, and cache options. |
| `createReciper({ merge })` | Import fixed `recipe`; remove external merger injection. |
| `@teacss/preset-standard/merge` | Import unified `cn`; canonical icon conflicts now apply too. |
| `@teacss/preset-icons/merge` | Import unified `cn`; Standard cross-prefix/composite conflicts now apply too. |
| `pluginStandard`, `pluginIcon`, `createStandardMerger`, `StandardMergerOptions` | Remove preset-merger composition and its configuration. |
| `MERGE_OPAQUE`, `MergerProtocolError` | Remove plugin protocol dependencies and error-name/code checks. |
| `ConflictAtoms`, `ConflictMeta`, `MergerOptions`, `MergerPlugin`, `MergerProtocolErrorCode`, `MergerTokenOccurrence`, `MergerTokenView`, `OverlapMode`, `ResolveVerdict` | Remove retired custom-merger type references. |

Both root entries export the callable types `Merger` and `Reciper`, plus
`ClassDict`, `ClassValue`, `ClassProp`, `RecipeIntrospection`, and `VariantProps`.

There is no silent preset-only compatibility wrapper. Review exact output at
old call sites before migration. Custom CSS rules and `@shortcut` generation
remain supported, but classes does not infer their cross-prefix conflicts.
Handle application-specific override decisions explicitly while preserving
original built-in fragments until the final merge.

## Deduplicate the runtime owner

Recipe libraries should peer-depend on and externalize `@teacss/classes`.
`teacss` is a facade over it; two facade copies resolving to one classes module
can now extend each other's recipes. Two classes copies have separate registries
and reject cross-copy parents. Keep cross-package extension and `VariantProps`
tests; copying `.config` cannot create a valid parent.

## Verify input and sequence boundaries

- Keep caller `className` last and preserve raw base / variant / compound
  fragments. Nested `cn` calls can lose information required by later tokens.
- Keep raw condition order and consistent language-tag case. Matching CSS
  conditions do not automatically imply equivalent merge identities.
- Noncanonical icon strings remain opaque; unknown declarations merge by prefix.
  Standard classification still accepts invalid CSS values by prefix shape.
- Arrays, dictionaries, and templates still execute own getter/Proxy reads.
  User exceptions propagate unchanged. Invalid input lengths now throw ordinary
  `TypeError` with `[TeaCSS classes]` messages, rather than the removed protocol
  error class. Recipe schema errors retain their contextual TypeErrors.
- Cache capacities and all-caches-off controls are private; remove runtime
  configuration or imports that depend on them.

## Maintainer checks

Regenerate fixed policy after changing its Standard authoring source or Icons
syntax:

```sh
bun run gen:merge
bun run check:generated
bun test packages-engine/classes packages-presets/preset-standard packages-presets/preset-icons
bun run check:recipe-types
bun run check:packaging
bun run docs:build
bun run verify
```

The tracked pair fixture is derived from baseline
`39a1d8d2cc8fec9971051a3fd06924d72f29d1e6`; normal verification uses it offline.
`bench:classes --check-equivalence` also compares against an isolated historical
build. Use the complete benchmark command for performance acceptance; cache-hit
numbers alone do not establish cold-merge or bundle-size improvements.

See the [current runtime contract](../proposals/v00-teacss.md#runtime-classes)
for supported behavior and [maintaining](maintaining.md) for release procedures.
