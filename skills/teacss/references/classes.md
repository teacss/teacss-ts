# Runtime Classes

Install `@teacss/classes` as an application dependency and import `cn`,
`recipe`, and their types directly from it. `teacss` is a development tool and
does not re-export runtime class helpers. For reusable package setup, see
[integration authors](integration-authors.md).

## `cn`

Pass classes in source order, with caller overrides last:

```ts
import { cn } from "@teacss/classes";

cn("d:flex p:2", "p:4"); // "d:flex p:4"

const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  compact && "gap:1x p-x:2x",
  { "bg-color:primary-200 text-color:primary-950": active },
  callerClassName,
);
```

Inputs may be strings, nested arrays/tuples, truthy object keys, falsy branches,
numbers, bigints, or tagged templates. Keep complete tokens statically visible
for CSS extraction. Tagged templates concatenate exactly, so include spaces:

```ts
const spacing = "p:4";
cn`${spacing} ${callerClassName}`;
```

### Merge model

Built-in coverage rules resolve conflicts within the same ordered condition
sequence. A broader declaration stays when a later one overrides only part of it:

```ts
cn("p:2@hover", "p:4");       // "p:2@hover p:4"
cn("p:2@hover", "p:4@hover"); // "p:4@hover"
cn("p:2", "p-x:4!");         // "p:2 p-x:4!" — vertical padding survives
cn("blur:2!", "filter:none"); // "blur:2!"
```

- Importance takes precedence over source order. An important component in the
  filter, backdrop-filter, shadow, or scrollbar family also removes an ordinary
  whole-property token under the same conditions.
- Only complete `lang-` / `!lang-` tag payloads ignore ASCII case.
  `cn("p:1@lang-zh-CN", "p:2@lang-zh-cn")` returns `"p:2@lang-zh-cn"`.
  `zh`, `zh-CN`, and `zh-Hans` stay separate. Other condition case, order, and
  repetition stay significant; the winner keeps its spelling.
- All `icon:value` tokens share the `icon` identity, including unsupported
  values: `cn("icon:bad icon:other icon:bad")` returns `"icon:bad"`. Bare `icon`
  has a separate keyword identity.
- Unknown declarations merge by their own prefix. Application shortcuts have
  no built-in cross-prefix coverage. Merger plugins and recipe merger injection
  are unsupported. DOM role/mode attributes do not participate in `cn`.

`cn` validates neither values nor conditions and generates no CSS.
`cn("p:4", "p:invalid")` returns `"p:invalid"`, which emits no CSS. Choose
supported values from the [property reference](properties/index.md).

Pass original fragments to one final `cn` call. Pre-merging can lose information:
merging `filter:none!` with `brightness:50` first, then adding `blur:2!`, loses
brightness; merging all three together retains it. Recipes already preserve
fragments until each element's final merge.

## `recipe` fields

| Field | Meaning |
| --- | --- |
| `defaults` | Base styles: a string for one element, or a map of named slots. Required unless extending. |
| `variants` | Styles added by each selected condition. |
| `defaultVariants` | Initial selections used when a selection is omitted. |
| `compoundVariants` | `className` styles applied when its selections match. |
| `extend` | Parent recipe whose mode, slots, styles, and variants are inherited. |

Use `defaults` at the definition's top level in both modes. Do not rename
`compoundVariants[].className` or caller `className` to `defaults`.

Each element merges in this order: base styles → selected variants → matching
compounds in declaration order → caller `className`.

## Single-element recipe

```ts
import { recipe } from "@teacss/classes";

const badge = recipe({
  defaults: "d:inline-flex gap:1x p-y:1x p-x:2x rd:9999px",
  variants: {
    tone: {
      ready: "bg-color:success-200 text-color:success-950",
      queued: "bg-color:neutral-200 text-color:neutral-950",
    },
  },
  defaultVariants: { tone: "ready" },
  compoundVariants: [
    { tone: "ready", className: "font-weight:7x" },
  ],
});

badge({ tone: "ready", className: "p-x:3x" }); // one merged string
```

String-mode variant choices and compound outputs must also be strings.

## Multi-element recipe

```ts
const notice = recipe({
  defaults: {
    frame: "d:grid gap:3x p:4",
    icon: "w:4x h:4x",
    title: "font-weight:7x",
    message: "line-height:[1.5]",
  },
  variants: {
    tone: {
      neutral: { frame: "border-color:neutral-500" },
      success: { frame: "border-color:success-600", title: "text-color:success-950" },
    },
    compact: { true: { frame: "p:2" } },
  },
  defaultVariants: { tone: "neutral", compact: false },
  compoundVariants: [
    { tone: "success", compact: true, className: { frame: "bg-color:success-200" } },
    { tone: "success", classKeys: ["title", "message"], className: "letter-spacing:[0]" },
  ],
});

const classes = notice({ tone: "success", compact: false });
classes.frame({ compact: true, className: "p:3" });
classes.icon();
classes.title();
```

An object with even one slot uses multi-element mode. `root` has no special
meaning. Each resolver can replace selections and append caller `className`
without changing shared selections or sibling slots. Pass `className` to a
resolver, not to the top-level multi-element call.

Variant choices use slot maps. Each compound uses exactly one output form:

- A non-empty `className` slot map.
- A string `className` broadcast to a non-empty `classKeys` array of distinct,
  declared or inherited slots. Sparse arrays are invalid.

Only `compoundVariants[].classKeys` broadcasts styles.

## Selections and names

- Omitted selections use `defaultVariants`; `null` disables a selection.
- A compound may match any choice in a non-empty array:
  `{ tone: ["ready", "queued"], className: "shadow:2x" }`.
- A canonical numeric choice key such as `"2"` accepts both `2` and `"2"`.
- Declaring `"true"` or `"false"` permits both boolean selections. An undeclared
  boolean side adds no variant styles but can match compounds. Its string form
  is valid only if declared.
- Slot names cannot be empty/whitespace-only or `class`, `className`, `then`,
  `toJSON`, `toString`, `valueOf`. Avoid object-literal `__proto__`, which does
  not create an own key.
- Variant names reserve `class`, `className`, `classKeys`; `defaults`, `parts`,
  `styles`, and `styleKeys` remain available. `defaults` is also a valid slot.
- Put responsive/state conditions in static classes such as `p:2 p:4@md`;
  recipes have no responsive-prop syntax.

## Component props

```ts
import { omitAttributes, type ClassProp, type VariantProps } from "@teacss/classes";

type NoticeProps = VariantProps<typeof notice> & ClassProp;

function noticeClassName({ className, ...variants }: NoticeProps) {
  return notice(variants).frame({ className });
}

const rest = omitAttributes(props, ["tone", "compact", "className"]);
// Spread rest onto the DOM element; the listed props stay component-owned.
```

`VariantProps` extracts effective selections; `ClassProp` adds optional
`className`. `class` is not an alias.

`omitAttributes` compares names case-insensitively, copies own enumerable
entries without mutating the input, and preserves symbol-keyed entries.

## Extension and introspection

```ts
const featuredNotice = recipe({
  extend: notice,
  variants: { emphasis: { strong: { title: "font-size:[16px]" } } },
});
```

A child may omit `defaults` to inherit the parent's mode and base styles.
Explicit `defaults` must retain that mode; a map may add slots. Keep schemas
finite and concrete, without open index signatures or ambiguous union-shaped
slot/variant keys.

Parent and child must use the same loaded `@teacss/classes` module. Duplicate
installed copies do not share recipe identity.

Every recipe exposes a read-only, deeply frozen `config` snapshot typed as
`RecipeIntrospection` (exported by `@teacss/classes`):

| Property | Contents |
| --- | --- |
| `anatomy` | Effective slot names; `[]` for single-element recipes. |
| `variants` | Variant names mapped to choice names. |
| `defaultVariants` | Initial selections; booleans normalized to `"true"` / `"false"`. |
| `compoundVariantCount` | Number of compound entries. |

A child's snapshot includes its inherited configuration.
