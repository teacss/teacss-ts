# @teacss/merge

**Semantic class merging for TeaCSS.**

This package joins clsx-style class inputs and removes earlier TeaCSS tokens
that are overridden by later tokens under the same condition sequence. The
algorithm is independent of CSS generation and ships with no runtime
dependencies: callers provide vocabulary-specific conflict metadata and optional
merger plugins.

## Usage

```sh
bun add @teacss/merge
```

```ts
import { createMerger } from "@teacss/merge";

const cn = createMerger({
  conflicts: {
    keywords: {
      flex: "display",
      hidden: "display",
    },
    overlaps: {
      p: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
      "p-x": ["padding-left", "padding-right"],
    },
  },
});

cn("p:4 flex", "p:8"); // "flex p:8"
cn("p:4", "p-x:8"); // "p:4 p-x:8"
```

For the standard TeaCSS vocabulary, use the pre-bound merger instead:

```ts
import { cn } from "@teacss/preset-standard/merge";
```

## API

`createMerger(options?)` returns a callable `Merger` that accepts strings,
arrays, conditional class dictionaries, falsy values, numbers, and tagged
templates. It preserves the order of surviving tokens; it does not sort them.

Options:

- `conflicts`: keyword and shorthand/longhand conflict footprints.
- `overlap`: `"precise"` by default, or `"symmetric"` for last-intersection wins.
- `plugins`: token, conflict-group, and pair-resolution hooks. Token hooks also
  receive a `{ viewToken }` context for inspecting the merger's parsed token
  shape without importing a parser.
- `cache`: LRU settings, or `false` to disable caching.

The package also exports the public merger, conflict, plugin, token-view, and
input types used to build custom integrations.

## Migration from Core

Import `createMerger` and all merger-owned types from `@teacss/merge`. The old
Core root exports, `@teacss/core/merge` subpath, `generator.merge`, and Core
`conflicts` / `mergePlugins` config fields have been removed without forwarding
aliases. For the standard vocabulary, replace `generator.merge(...)` with the
pre-bound `cn` from `@teacss/preset-standard/merge`. The all-in-one `cn` from
`teacss` also composes official preset-specific metadata such as the canonical
icon grammar.

## Status

Pre-1.0. Public merge APIs may change before the stable release.
