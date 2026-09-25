# Runtime Classes

Normal applications import the fixed Standard and Icons runtime:

```ts
import {
  cn,
  omitAttributes,
  recipe,
  type ClassProp,
  type RecipeIntrospection,
  type VariantProps,
} from "teacss";
```

`recipe` creates runtime class recipes.
`@teacss/classes` owns these functions; `teacss` directly re-exports them.
See [integration authors](integration-authors.md) for recipe library packaging.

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

Only `lang-` / `!lang-` language-code payloads ignore ASCII case. Other condition
case, order, and repetitions stay significant. `cn("p:1@lang-ZH", "p:2@lang-zh")`
returns `"p:2@lang-zh"`. Winners keep their spelling; conditions are not validated.

The important horizontal override cannot erase the remaining top and bottom
padding. All `icon:value` declarations merge by the `icon` prefix, including
unsupported values, with the same ordered-condition and importance rules. Bare
`icon` has a separate keyword identity. Theme and mode live in DOM attributes
and do not participate in `cn`. Application shortcuts have
no built-in cross-prefix footprints. Unknown declarations merge only by their
own prefix; custom merger plugins and external recipe merger injection are
not supported.
An important component of the filter, backdrop-filter, shadow, or scrollbar
family also removes an ordinary whole-property token under the same conditions:
`cn("blur:2!", "filter:none")` returns `"blur:2!"`.

`cn` merges syntax; it does not generate CSS or validate values:

```ts
cn("p:4", "p:invalid");
// "p:invalid"

cn("icon:bad icon:other icon:bad");
// "icon:bad"
```

A structurally recognized unsupported winner may therefore emit no CSS.
Always choose values from the focused [property reference](properties/index.md).

Pass original class fragments to one final `cn` call. Pre-merging can discard
information needed by later composite overrides: merging `filter:none!` with
`brightness:50` first, then adding `blur:2!`, loses the brightness component;
merging all three together retains it. Recipes preserve their fragments until
each element's final merge.

## Single-Element `recipe`

A string top-level `className` value defines one element:

```ts
const badge = recipe({
  className: "d:inline-flex gap:1x p-y:1x p-x:2x rd:9999px",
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

badge({
  tone: "ready",
  className: "p-x:3x",
});
```

In string mode, variant choices and compound `className` values are strings.
The call returns one merged string. Order is base classes, selected variants,
matching compounds in declaration order, then caller `className`.
Every recipe without `extend` must declare top-level `className`.

## Multi-Element `recipe`

An object top-level `className` value defines named elements:

```ts
const notice = recipe({
  className: {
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
      classKeys: ["title", "message"],
      className: "letter-spacing:[0]",
    },
  ],
});
```

`root` is not required or special, and an object with one key is still
multi-element mode. Named class keys cannot be empty or whitespace-only, `class`,
`className`, `then`, `toJSON`, `toString`, or `valueOf`. Avoid `__proto__`:
an object literal does not create it as an own key.

Multi-element choices are class-target maps. Calling the recipe captures shared
selections and returns one resolver per effective named class:

```ts
const classes = notice({
  tone: "success",
  compact: false,
});

classes.frame({
  compact: true,
  className: "p:3",
});
classes.icon();
classes.title();
```

A resolver may replace selections for that invocation and append its own
`className`. It does not mutate captured selections or sibling resolvers.
Pass no top-level `className` to a multi-element recipe call.

### Compound `classKeys`

A multi-element compound uses exactly one output form:

- a non-empty `className` target map; or
- one string `className` plus a non-empty `classKeys` array that broadcasts it.

`classKeys` may contain declared or inherited class names and must be dense,
unique, and valid. It is reserved as a variant name. Only nested
`compoundVariants[].classKeys` is a broadcast selector.

The name `className` is interpreted at its boundary. Top-level
`definition.className` supplies base classes and selects string or object mode.
`compoundVariants[].className` supplies a compound output. Caller `className`
belongs to a single-element recipe call or one named resolver; a multi-element
recipe call itself accepts shared selections only.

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
- `class`, `className`, and `classKeys` are reserved variant names; `parts`,
  `styles`, and `styleKeys` are available as ordinary variant names.
- Keep responsive and state behavior in static class values such as
  `p:2 p:4@md`; do not invent responsive recipe props.

## Component Types

```ts
type NoticeProps = VariantProps<typeof notice> & ClassProp;

function noticeClassName({ className, ...variants }: NoticeProps) {
  return notice(variants).frame({ className });
}
```

`VariantProps` extracts effective selections. `ClassProp` adds optional
`className`; `class` is never an alias. Pass `className` directly to a
single-element recipe or to one multi-element resolver.

## Introspection

Every recipe function carries a read-only, deep-frozen `config` snapshot
typed as `RecipeIntrospection`, so tooling can enumerate the variant space
without parsing source:

```ts
const introspection: RecipeIntrospection = notice.config;

introspection.anatomy; // declared className object keys; [] for single-element
introspection.variants; // axis -> choice names
introspection.defaultVariants; // declared defaults; booleans as "true"/"false"
introspection.compoundVariantCount; // declared compound entry count
```

Extension reflects the merged variant space in the child's snapshot.

## Pass-through attributes

When a component accepts recipe props plus arbitrary DOM attributes, strip
the component-owned names before spreading with `omitAttributes`:

```ts
import { omitAttributes } from "teacss";

const rest = omitAttributes(props, ["tone", "size", "className"]);
// spread `rest` onto the element; tone/size/className stay component-owned
```

Names compare case-insensitively (`onClick` and `onclick` collide on the
same HTML attribute). The input object is not mutated; only own enumerable
entries are copied, and symbol-keyed entries are preserved.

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

An extending child may omit `className` and inherit its parent's mode, base
fragments, and named classes. If supplied, child `className` must keep the same
string/object mode; an object child may add names.

Extension requires the same loaded `@teacss/classes` module as the parent.
Both public entry points share identity; duplicate classes copies do not.
Keep recipe schemas finite and concrete; avoid open index signatures or
ambiguous union-shaped class and variant keys.
