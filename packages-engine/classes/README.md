# @teacss/classes

**Typed class composition and semantic merging for TeaCSS.**

This package joins nested class-value inputs and removes earlier TeaCSS tokens
that are overridden by later tokens under the same condition sequence. The
algorithm is independent of CSS generation and ships with no runtime
dependencies: callers provide vocabulary-specific conflict metadata and optional
merger plugins.

## Recipe composition

Most applications should use the normal definer from `teacss`. It is pre-bound
to the official standard-and-icon `cn`, so conflicts are resolved inside each
part:

```ts
import { defineRecipe, type ClassProp, type VariantProps } from "teacss";

const button = defineRecipe({
  parts: {
    root: "d:inline-flex align-items:center p:2 p:4@md",
    icon: "inline-size:4x",
    label: "",
  },
  variants: {
    size: {
      small: {
        root: "p:2",
        icon: "inline-size:3x",
      },
      large: {
        root: "p:4",
        icon: "inline-size:5x",
      },
    },
    disabled: {
      true: {
        root: "opacity:50 pointer-events:none",
      },
    },
  },
  defaultVariants: {
    size: "small",
    disabled: false,
  },
  compoundVariants: [
    {
      size: "large",
      disabled: true,
      className: {
        root: "font-weight:700",
        icon: "opacity:80",
      },
    },
  ],
});

const large = button({
  size: "large",
});

large.root({
  disabled: true,
  className: "p:6",
});
large.icon();
large.label();

type ButtonProps = VariantProps<typeof button> & ClassProp;

function buttonClassName({ className, ...variants }: ButtonProps) {
  const styles = button(variants);
  return styles.root({ className });
}
```

Every definition, including an extending child, declares an own
`parts.root`. A root-only recipe is simply:

```ts
const badge = defineRecipe({
  parts: {
    root: "d:inline-flex radius:full p-x:2",
  },
});
```

A recipe call accepts only shared variant selections and returns a resolver for
every part. Each resolver accepts all recipe selections plus `ClassProp`; its
local selections and `className` apply only to that part invocation. Compounds
are re-evaluated against that local selection without mutating the captured
recipe result or sibling resolvers.

The one-sided `disabled` variant above is boolean-capable. `true` is
branch-backed and emits its fragment; boolean `false` is a distinct branchless
state that emits no variant fragment but remains available to defaults,
part-local selections, and compound matching. The undeclared string `"false"`
is not an alias for that branchless state.

Responsive and stateful behavior stays in static TeaCSS class values using
suffix conditions such as `p:4@md` and `bg-color:blue-600@hover`; recipe props
do not introduce responsive objects.

Recipes extend one parent created by the exact same definer:

```ts
const primaryButton = defineRecipe({
  extend: button,
  parts: {
    root: "bg-color:blue-500 text-color:white",
  },
});
```

### Standalone joining

The `@teacss/classes#defineRecipe` export uses the same recipe model without
semantic conflict resolution:

```ts
import { defineRecipe } from "@teacss/classes";

const card = defineRecipe({
  parts: {
    root: "p:2 p:4",
    header: "font-weight:700",
  },
});

card().root(); // "p:2 p:4"
```

Use this entry for vocabulary-neutral recipe libraries that intentionally
preserve conflicts.

### Custom merger binding

Advanced library authors can bind one custom merger to a private definer:

```ts
import { createDefiner, createMerger } from "@teacss/classes";

const merge = createMerger({ conflicts, plugins });
export const defineLibraryRecipe = createDefiner({ merge });

export const libraryButton = defineLibraryRecipe({
  parts: {
    root: "p:2",
  },
});
```

`createDefiner` accepts the required `merge` field; there is no `merger` alias.
Extension identity belongs to the exact definer function, not merely to the
merger.

Libraries that export normal recipes for downstream extension must peer-depend
on and externalize `teacss`; standalone recipe libraries do the same for
`@teacss/classes`. Consumers deduplicate that owning runtime. A custom recipe
library additionally exports the exact custom definer used to create its
parents. Recreating a definer, loading another physical or versioned runtime,
or loading the parent and definer from different provider-package instances
breaks extension identity even when declarations and merger behavior match.
Deduplicating only `@teacss/classes` does not repair a duplicated custom-definer
provider. `VariantProps` extraction is structural and needs no runtime
identity; only `extend` has this exact-identity requirement.

## Class merging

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

## Merger API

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

Pre-1.0. Public recipe and merge APIs may change before the stable release.
