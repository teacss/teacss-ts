# @teacss/classes

**Typed class composition and semantic merging for TeaCSS.**

This package joins nested class-value inputs and removes earlier TeaCSS tokens
that are overridden by later tokens under the same condition sequence. The
algorithm is independent of CSS generation and ships with no runtime
dependencies: callers provide vocabulary-specific conflict metadata and optional
merger plugins.

## Usage

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";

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
cn('content:["hello world"]', 'content:["good bye"]'); // 'content:["good bye"]'
```

Whitespace inside attached `[]` literal regions stays within its TeaCSS token;
quotes and semicolons retain the normal class-list treatment.

For the standard TeaCSS vocabulary, use the pre-bound merger instead:

```ts
import { cn } from "@teacss/preset-standard/merge";
```

### Variant composition

`defineVariants()` builds a typed class composer without applying semantic
conflict resolution:

```ts
import { defineVariants, type VariantProps } from "@teacss/classes";

const button = defineVariants({
  defaults: "d:inline-flex align-items:center",
  variants: {
    size: {
      small: "p:2",
      large: "p:4",
    },
  },
  defaultVariants: {
    size: "small",
  },
});

type ButtonVariants = VariantProps<typeof button>;

const large: ButtonVariants = { size: "large" };
button({ ...large, className: "justify-content:center" });
// "d:inline-flex align-items:center p:4 justify-content:center"
```

The configuration accepts `defaults`, `variants`, `defaultVariants`, and
`compoundVariants`. `className` is the only field that adds output classes from
either caller overrides or `compoundVariants` entries; `ClassProp` models that
single optional caller field. `class` is not an output alias. Both `class` and
`className` are reserved variant names, and untyped configurations that declare
either name fail fast. The composer normalizes nested `ClassValue` inputs but
preserves conflicting tokens; pass its result to a configured merger when
conflict resolution is desired.

## API

`createMerger(options?)` returns a callable `Merger` that accepts strings,
arrays, conditional class dictionaries, falsy values, numbers, and tagged
templates. It preserves the order of surviving tokens; it does not sort them.

Options:

- `conflicts`: keyword and shorthand/longhand conflict footprints.
- `overlap`: `"precise"` by default, or `"symmetric"` for last-intersection wins.
- `plugins`: ordered, uniquely named plugins with optional static `conflicts`,
  token transforms, dynamic groups, drop-only finalizers, and pair resolvers.
- `cache`: LRU settings, or `false` to disable caching.

Each static conflict value is one atom or a readonly atom array. Static metadata
is composed once from top-level options and then plugins. Identical atom sets
deduplicate; a different set for the same keyword or declaration key is a
protocol error. Keyword and declaration keys are separate namespaces.
Shared CSS atoms use CSS property names; a third-party private atom must begin
with that plugin's unique name.

```ts
import {
  createMerger,
  MERGE_OPAQUE,
  type MergerPlugin,
} from "@teacss/classes";

const plugin: MergerPlugin = {
  name: "example-icons",
  conflicts: {
    keywords: {},
    overlaps: { icon: "example-icons:icon" },
  },
  group(token) {
    if (token.keyword || token.prefix !== "icon") return null;
    return token.value?.includes("-") ? null : MERGE_OPAQUE;
  },
};

const cn = createMerger({ plugins: [plugin] });
```

`MERGE_OPAQUE` is terminal classification. Different opaque raw strings survive;
an exact duplicate keeps only its last occurrence and never enters finalizers or
pair resolution. Import and return the named marker rather than raw `false`.

Token transforms receive a readonly token list and a run-local `viewToken()`
function. Their result must be an array of individual non-empty class tokens;
whitespace is valid only inside an attached `[]` literal region. Transform
output is not split or group-expanded again. Dynamic
`group()` hooks return atoms, `MERGE_OPAQUE`, or `null`. `finalize()` receives
current non-opaque occurrences with stable ids and may only return ids to drop;
`null` and `[]` both drop nothing. Every returned id must be an integer, unique,
and present in that exact input. Core validates the whole result before applying
any drop. `resolve()` may return `"earlier"`, `"later"`, `"none"`, or `null`.

The package exports the `MergerProtocolError` class and the
`MergerProtocolErrorCode` type. Errors expose `code` plus optional `plugin` and
`hook` fields. The eight codes cover invalid/duplicate plugin names, invalid or
colliding static metadata, and invalid transform, group, finalizer, or resolver
results. Hook exceptions are propagated unchanged. A failed run writes neither
the input LRU nor tagged-template call-site cache.

Plugin arrays, hook references, static records, and atom arrays are snapshotted
when `createMerger()` runs. Hooks are called with `this === undefined` and should
be pure. If a hook closes over mutable state, use `cache: false`.

## Conflict Semantics

Only tokens with the same ordered condition sequence and intersecting atom
footprints are candidates. Important wins over non-important regardless of
input order or footprint width. With equal importance, precise mode drops an
earlier token only when the later footprint covers it; symmetric mode treats
any intersection as coverage. Surviving tokens keep their original order.

Merge never validates TeaCSS or CSS values. A structurally parsed declaration
uses its declared or fallback footprint even when the value is unsupported or
empty:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
cn("p:4", "p:"); // "p:"
```

## Status

Pre-1.0. Public merge APIs may change before the stable release.
