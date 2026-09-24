# @teacss/classes

Typed class composition and vocabulary-aware conflict resolution.

Applications using the official vocabulary should import `cn` and `recipe`
from `teacss`. Use this low-level package to build a custom merger or
integration. It does not generate CSS or validate utility values.

## Recipes

A string `className` defines a single-element recipe. Calling it returns a
merged string and accepts a caller override:

```ts
import { recipe, type ClassProp, type VariantProps } from "teacss";

const badge = recipe({
  className: "d:inline-flex align-items:center p-x:2",
  variants: {
    tone: {
      neutral: "bg-color:gray-100 text-color:gray-900",
      accent: "bg-color:blue-500 text-color:white",
    },
  },
  defaultVariants: { tone: "neutral" },
});

badge({ tone: "accent", className: "p-x:3" });

type BadgeProps = VariantProps<typeof badge> & ClassProp;
```

An object `className` defines named elements. Every key is ordinary; `root`
is not required or special. The recipe call selects shared variants and returns
one resolver per key. Caller `className` belongs to a resolver, not the recipe
call.

```ts
const button = recipe({
  className: {
    container: "d:inline-flex align-items:center p:2",
    icon: "inline-size:4x",
  },
  variants: {
    size: {
      small: { container: "p:2", icon: "inline-size:3x" },
      large: { container: "p:4", icon: "inline-size:5x" },
    },
  },
  compoundVariants: [
    {
      size: "large",
      classKeys: ["container", "icon"],
      className: "opacity:80",
    },
  ],
});

const classes = button({ size: "large" });
classes.container({ className: "p:6" });
classes.icon();
```

Multi-element choices target named elements with maps. A compound uses either a
`className` target map or a string `className` plus a non-empty, unique
`classKeys` list. The forms cannot be combined. `class`, `className`, and
`classKeys` are reserved variant names.

A one-sided boolean variant supports the undeclared opposite boolean as a
branchless state. The corresponding string is not an alias. Keep responsive
behavior in class conditions such as `p:4@md`, not variant objects.

Recipes may `extend` one parent created by the exact same reciper. A child may
inherit `className`, but an explicit value must preserve the parent's string or
object mode.

## Custom reciper

```ts
import { createMerger, createReciper } from "@teacss/classes";

export const merge = createMerger({ conflicts, plugins });
export const recipe = createReciper({ merge });
```

A custom integration must export and deduplicate the exact reciper that created
its extendable recipes. Recreating it breaks extension identity even when the
merger is equivalent. `VariantProps` is type-only and has no runtime identity
requirement.

## Class merging

```sh
bun add @teacss/classes
```

```ts
import { createMerger } from "@teacss/classes";

const cn = createMerger({
  conflicts: {
    keywords: { hidden: "display" },
    overlaps: {
      p: ["padding-top", "padding-right", "padding-bottom", "padding-left"],
      "p-x": ["padding-left", "padding-right"],
    },
  },
});

cn("p:4", "p-x:8!"); // "p:4 p-x:8!"
```

`createMerger` accepts nested class values, conditional dictionaries, tagged
templates, and falsy values. It preserves surviving-token order.

| Option      | Purpose                                                          |
| ----------- | ---------------------------------------------------------------- |
| `conflicts` | Defines keyword and declaration footprints.                      |
| `overlap`   | Uses precise coverage by default or symmetric intersection.      |
| `plugins`   | Adds transforms, dynamic groups, finalizers, and pair resolvers. |
| `cache`     | Configures the shared input LRU; `false` disables it.            |

Only tokens with the same ordered conditions can conflict. With different
importance, the important token removes the other only when it covers the full
footprint. Merge never validates values:

```ts
cn("p:4", "p:invalid"); // "p:invalid"
```

Keep original fragments until the final merge. Plugins may depend on the full
sequence, so nested merges of intermediate strings need not equal one flat
merge. Recipes retain their fragments through extension and merge once per
resolved element.

Plugins use uniquely named private atoms, `MERGE_OPAQUE` for terminal token
classification, and `MergerProtocolError` for stable protocol failures. Hooks
should be pure; use `cache: false` when they close over mutable state.

Pre-1.0. Public recipe and merge APIs may change before the stable release.
