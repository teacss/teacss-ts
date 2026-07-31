# Runtime Classes

Normal applications import the merger and recipe definer already bound to the
official Standard and icon vocabularies:

```ts
import {
  cn,
  recipe,
  type ClassProp,
  type VariantProps,
} from "teacss";
```

`recipe` creates runtime class recipes through the integration's official
merger. Use [integration-author APIs](integration-authors.md) only when
building a custom integration.

## `cn`

Pass class values in source order:

```ts
cn("d:flex p:2", "p:4");
// "d:flex p:4"
```

`cn` accepts strings, nested arrays/tuples, truthy object keys, falsy branches,
numbers, bigints, and tagged-template calls. Prefer complete static strings:

```ts
const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  compact && "gap:1x p-x:2x",
  {
    "bg-color:teal-700": active,
    "text-color:white": active,
  },
  callerClassName,
);
```

Put caller `className` last when it should have the final override opportunity.
Tagged templates concatenate exactly. Interpolate only strings whose complete
tokens remain statically visible at their definitions, and include token
boundaries:

```ts
const spacing = "p:4";
cn`${spacing} ${callerClassName}`;
```

### Merge model

A later token replaces an earlier token only when their semantic declaration
footprints conflict under the same ordered condition sequence:

```ts
cn("p:2@hover", "p:4");
// "p:2@hover p:4"

cn("p:2@hover", "p:4@hover");
// "p:4@hover"

cn("p:2", "p-x:4!");
// "p:2 p-x:4!"
```

The important inline-axis override cannot erase the surviving block-axis
padding. Official icon tokens merge as one icon family, while `reset:*`
profiles form one opaque family independent from ordinary utilities.

`cn` merges syntax; it does not generate CSS or validate values:

```ts
cn("p:4", "p:invalid");
// "p:invalid"
```

A structurally recognized unsupported winner may therefore emit no CSS.
Always choose values from the focused [property reference](properties/index.md).

## Single-Element `recipe`

A string `styles` value defines one element:

```ts
const badge = recipe({
  styles: "d:inline-flex gap:1x p-y:1x p-x:2x rd:full",
  variants: {
    tone: {
      ready: "bg-color:teal-100 text-color:teal-900",
      queued: "bg-color:gray-100 text-color:gray-700",
    },
  },
  defaultVariants: {
    tone: "ready",
  },
  compoundVariants: [{
    tone: "ready",
    className: "font-weight:7x",
  }],
});

badge({
  tone: "ready",
  className: "p-x:3x",
});
```

In string mode, variant choices and compound `className` values are strings.
The call returns one merged string. Order is base styles, selected variants,
matching compounds in declaration order, then caller `className`.
Every recipe without `extend` must declare `styles`.

## Multi-Element `recipe`

An object `styles` value defines named elements:

```ts
const notice = recipe({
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
      styleKeys: ["title", "message"],
      className: "letter-spacing:[0]",
    },
  ],
});
```

`root` is not required or special, and an object with one key is still
multi-element mode. Style names cannot be empty or whitespace-only, `class`,
`className`, `then`, `toJSON`, `toString`, or `valueOf`. Avoid `__proto__` in
ordinary object literals because JavaScript does not create it as a normal own
data key; low-level null-prototype objects are an advanced escape hatch.

Multi-element choices are style-target maps. Calling the recipe captures shared
selections and returns one resolver per effective style:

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
```

A resolver may replace selections for that invocation and append its own
`className`. It does not mutate captured selections or sibling resolvers.
Pass no top-level `className` to a multi-element recipe call.

### Compound `styleKeys`

A multi-element compound uses exactly one output form:

- a non-empty `className` target map; or
- one string `className` plus a non-empty `styleKeys` array that broadcasts it.

`styleKeys` may contain declared or inherited style names and must be dense,
unique, and valid. It is reserved as a variant name, while `parts` is available
as an ordinary variant name. Only nested `compoundVariants[].styleKeys` is
supported; retired top-level `parts` is not an alias for `styles`.

## Selection Semantics

- Defaults fill omitted selections.
- Passing `null` disables a selection.
- A compound condition may use a non-empty array to match any listed choice:
  `{ tone: ["ready", "queued"], className: "shadow:2x" }`.
- A canonical numeric choice key such as `"2"` accepts the number `2` as a
  selection as well as the string `"2"`.
- Declaring either `"true"` or `"false"` makes both booleans valid. The
  undeclared side is branchless but may still select compounds.
- The opposite string is not an alias for the opposite boolean.
- `class`, `className`, and `styleKeys` are reserved variant names; `parts` is
  available as an ordinary variant name.
- Keep responsive and state behavior in static class values such as
  `p:2 p:4@md`; do not invent responsive recipe props.

## Component Types

```ts
type NoticeProps =
  VariantProps<typeof notice> & ClassProp;

function noticeClassName({
  className,
  ...variants
}: NoticeProps) {
  return notice(variants).frame({ className });
}
```

`VariantProps` extracts effective selections. `ClassProp` adds optional
`className`; `class` is never an alias. Pass `className` directly to a
single-element recipe or to one multi-element resolver.

## Extension

```ts
const featuredNotice = recipe({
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

An extending child may omit `styles` and inherit its parent's mode, base
fragments, and named styles. If supplied, child `styles` must keep the same
string/object mode; an object child may add names.

Extension requires the exact definer function that created the parent. Keep
recipe schemas finite and concrete; avoid open index signatures or ambiguous
union-shaped style and variant keys.
