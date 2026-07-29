# Runtime Classes

Use this reference for conditional class composition with `cn`, typed component
recipes with `dr`, or integration-owned definers created with
`createDefiner`.

## Choose The Public Entry

Normal applications import the pre-bound APIs from `teacss`:

```ts
import {
  cn,
  dr,
  type ClassProp,
  type VariantProps,
} from "teacss";
```

- `cn` is bound to the official standard and icon merge vocabularies.
- `dr` is a recipe definer bound to that exact `cn`.
- `dr` is short for `defineRecipe`; `teacss` does not export a separate
  `defineRecipe` symbol.

`@teacss/classes` is the low-level package for integration authors. It exports
`createMerger`, `createDefiner`, and their types, but no pre-bound definer.
It does not export an application-ready `dr`.

In TeaCSS, **recipe** means only typed runtime class composition created by a
definer. Core and preset rules are utilities, and coordinated rule output is a
composite utility.

## Compose Class Values With `cn`

Pass class values in source order:

```ts
import { cn } from "teacss";

cn("d:flex p:2", "p:4");
// "d:flex p:4"
```

`cn` accepts:

- strings;
- nested mutable or readonly arrays and tuples;
- objects whose enumerable string keys are included when their values are
  truthy;
- falsy branches such as `false`, `null`, and `undefined`;
- numbers and bigints through the low-level `ClassValue` contract;
- tagged-template calls.

Normal component code should prefer complete static class strings:

```ts
const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  [compact && "gap:1x p-x:2x"],
  {
    "bg-color:teal-700": active,
    "text-color:white": active,
  },
  callerClassName,
);
```

Put caller `className` last when it should have the final override
opportunity.

### Tagged templates

The tagged form concatenates literal segments and resolved expressions exactly.
Include whitespace wherever two tokens need a boundary:

```ts
cn`p:${0}`; // "p:0"
cn`p:4@${"hover"}`; // "p:4@hover"
cn`${"p:4"} ${"m:2"}`; // "p:4 m:2"
```

### Conflict semantics

`cn` preserves the source order of surviving tokens; it does not sort them. A
later token replaces an earlier token only when their semantic declaration
footprints conflict under the same ordered condition sequence.

```ts
cn("p:2@hover", "p:4");
// "p:2@hover p:4"

cn("p:2@hover", "p:4@hover");
// "p:4@hover"
```

Unconditioned and conditioned tokens therefore coexist. Two condition
sequences with a different condition or a different order are separate merge
contexts.

Importance does not allow a partial override to erase unrelated declarations.
An important token removes another token only when its footprint fully covers
the token being removed:

```ts
cn("p:2", "p-x:4!");
// "p:2 p-x:4!"
```

The block-axis padding from `p:2` survives.

The official merger also understands canonical icon names:

```ts
cn("icon:carbon-sun", "icon:carbon-moon");
// "icon:carbon-moon"
```

Named `reset:*` profiles form one opaque merge family:

```ts
cn("reset:li", "reset:ul");
// "reset:ul"

cn("d:block", "reset:li");
// "d:block reset:li"
```

### Merging is not CSS validation

`cn` classifies token structure and declaration footprints. It does not
generate CSS and does not ask whether a value is accepted by its rule:

```ts
cn("p:4", "p:invalid");
// "p:invalid"
```

A structurally recognized unsupported value can replace an earlier class and
then generate no CSS. Use the standard property references to choose valid
values.

### Keep candidates statically discoverable

Source scanners must be able to see every possible utility. Put conditional
logic around complete literals:

```ts
cn(
  "d:inline-flex p:2",
  active && "bg-color:teal-700 text-color:white",
  className,
);
```

Do not construct property names or values from fragments at runtime.

## Define A Single-Element Recipe

Use a primitive string in `styles` when one recipe call styles one element:

```ts
import { dr } from "teacss";

const badge = dr({
  styles: "d:inline-flex align-items:center gap:1x p-y:1x p-x:2x radius:full",
  variants: {
    tone: {
      ready: "bg-color:teal-100 text-color:teal-900",
      queued: "bg-color:gray-100 text-color:gray-700",
    },
  },
  defaultVariants: {
    tone: "ready",
  },
  compoundVariants: [
    {
      tone: "ready",
      className: "font-weight:7x",
    },
  ],
});

const className = badge({
  tone: "ready",
  className: "p-x:3x",
});
```

For a single-element recipe:

- `styles` is a primitive string;
- every variant choice is a primitive string;
- every compound `className` is a primitive string;
- the call accepts effective variant selections and caller `className`;
- the call returns the merged class string directly.

Defaults fill omitted selections. Matching compounds contribute in declaration
order, followed by caller `className`.

## Define A Multi-Element Recipe

Use a non-empty object in `styles` when a component has several named
elements:

```ts
const notice = dr({
  styles: {
    frame: "d:grid gap:3x p:4",
    icon: "w:4x h:4x",
    title: "font-weight:7x",
    message: "line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: {
        frame: "border-color:gray-300",
      },
      success: {
        frame: "border-color:green-500",
        title: "text-color:green-800",
      },
    },
    compact: {
      true: {
        frame: "p:2",
      },
    },
  },
  defaultVariants: {
    tone: "neutral",
    compact: false,
  },
  compoundVariants: [
    {
      tone: "success",
      compact: true,
      className: {
        frame: "bg-color:green-100",
      },
    },
    {
      tone: "success",
      parts: ["title", "message"],
      className: "letter-spacing:[0]",
    },
  ],
});
```

Every `styles` key is an ordinary named style. `root` is neither required nor
special. An object with one key is still a multi-element recipe.

Multi-element variant choices always use style-target maps. A recipe call
captures shared selections and returns one resolver for every effective style:

```ts
const styles = notice({
  tone: "success",
  compact: false,
});

styles.frame({
  compact: true,
  className: "p:3",
});

styles.icon();
styles.title();
styles.message();
```

Each resolver accepts all effective selections plus `className`. Resolver
selections form a one-call local overlay: compounds are re-evaluated for that
style without mutating the captured result, a sibling resolver, or a later
call. Resolver `className` is appended only to that invocation.

A multi-element recipe call accepts shared selections only. It does not accept
top-level `className`; pass caller classes to the selected resolver.

## Compound Variants And `parts`

A single-element compound always uses a primitive-string `className`.

A multi-element compound must use exactly one of these forms:

1. a non-empty `className` style-target map for precise per-style output; or
2. a primitive-string `className` with a non-empty `parts` array to broadcast
   that string to several styles.

The two forms are mutually exclusive. A broadcast `parts` array:

- may name declared or inherited effective styles;
- must be dense and non-empty;
- must not contain duplicates;
- must not contain unknown style names.

`parts` is a **reserved field and cannot be used as a variant name**. It is
supported only as nested `compoundVariants[].parts`. The retired top-level
definition field `parts` is not an alias for `styles` and is rejected.

## Boolean, Null, And Static State

If a variant declares either a `"true"` or `"false"` choice, it accepts both
boolean states. The declared side emits its fragment. The opposite boolean is
a branchless state: it emits no fragment but remains valid in defaults, recipe
calls, resolver-local selections, and compound matching.

An undeclared string `"false"` is not an alias for boolean `false`.

Passing `null` explicitly disables a selection. Omitting a selection allows its
default to apply.

Keep responsive and state behavior inside static TeaCSS strings:

```ts
styles: "p:2 p:4@md bg-color:teal-700@hover"
```

Do not create responsive recipe objects or property-side condition forms.

## Type A Component Boundary

`VariantProps` extracts the effective recipe selections. `ClassProp` exposes
the one supported caller-class property, `className`:

```ts
import {
  type ClassProp,
  type VariantProps,
} from "teacss";

type NoticeProps =
  VariantProps<typeof notice> & ClassProp;

function noticeClassName({
  className,
  ...variants
}: NoticeProps) {
  return notice(variants).frame({ className });
}
```

`VariantProps` excludes both `className` and `class`. `ClassProp` adds optional
`className`; `class` is never an alias.

For a single-element recipe, pass `className` to the recipe call. For a
multi-element recipe, remove it before the shared recipe call and pass it to
one resolver.

## Extend A Recipe

A child keeps the parent styles, variants, defaults, and compounds, then adds
its own definition:

```ts
const featuredNotice = dr({
  extend: notice,
  variants: {
    emphasis: {
      strong: {
        title: "font-size:[16px]",
      },
    },
  },
});
```

An extending child may omit `styles` to inherit the parent's string or object
mode, base fragments, and named styles. If the child declares `styles`, it must
keep the same mode:

- a string parent accepts only string child styles;
- an object parent accepts only object child styles;
- an object child may add new named styles.

Extension succeeds only through the exact definer function that created the
parent. Sharing the same merger or equivalent TypeScript declarations is not
enough.

Recipe schemas must remain finite and statically concrete. Narrow
union-valued parents or `styles` before calling the definer. Avoid optional,
union-shaped, or open index-signature key sets that could advertise runtime
styles or variants absent from the selected branch. `__proto__` is not a safe
ordinary schema name.

## Create An Integration-Owned Definer

`@teacss/classes` exports `createDefiner` and no pre-bound recipe definer:

```ts
import {
  createDefiner,
  createMerger,
  type RecipeDefiner,
} from "@teacss/classes";

const merge = createMerger({
  conflicts,
  plugins,
});

export const dr = createDefiner({ merge }) as RecipeDefiner;
```

`createDefiner` requires the field `merge`. There is no `merger` alias and no
default merger. `createDefiner` is not exported from `teacss`.

The returned function owns extension identity. Export that exact function
beside every parent that downstream consumers may extend. Do not recreate it
from the same merger.

Libraries using the official `teacss#dr` peer-depend on and externalize
`teacss`. A custom integration peer-depends on `@teacss/classes` and exports
its exact definer. Consumers must deduplicate the integration that owns the
definer: loading another physical instance or version can break `extend` even
when types and merge behavior appear identical.

`RecipeDefiner` is the type-only named return contract for an
integration-owned definer. `VariantProps` extraction is type-level and does not
require runtime definer identity; only `extend` does.
