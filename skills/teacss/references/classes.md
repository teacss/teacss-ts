# Runtime Classes

Install `@teacss/classes` (maintained in teacss-rs) for `cn`, `recipe` and their
types; no other package re-exports runtime helpers. For reusable packages, see
[integration authors](integration-authors.md).

## `cn`

Pass classes in source order, with caller overrides last:

```ts
import { cn } from "@teacss/classes";

cn("d:flex p:2", "p:4"); // "d:flex p:4"

const className = cn(
  "d:inline-flex gap:2x p-x:3x",
  compact && "gap:1x p-x:2x",
  { "bg-color:primary-800 text-color:primary-000": active },
  callerClassName,
);
```

Inputs: strings, nested arrays/tuples, truthy object keys, falsy branches, numbers,
bigints or tagged templates. Keep tokens static for extraction. Templates
concatenate exactly; include spaces:

```ts
const spacing = "p:4";
cn`${spacing} ${callerClassName}`;
```

### Merge model

Coverage rules resolve conflicts within one ordered condition sequence.
Partial overrides preserve the broader declaration:

```ts
cn("p:2@hover", "p:4");       // "p:2@hover p:4"
cn("p:2@hover", "p:4@hover"); // "p:4@hover"
cn("p:2", "p-x:4!");         // "p:2 p-x:4!" — vertical padding survives
cn("blur:2!", "filter:none"); // "blur:2!"
```

- Importance precedes source order. Important filter, backdrop-filter, shadow
  or scrollbar components also remove ordinary whole-property tokens.
- `animation-composition:` survives `animation:` in either order.
- `dimensions:` / `size:` and their `min-` / `max-` groups collect both axis
  overrides: `cn("size:4x", "inline-size:8", "block-size:10")` drops `size:4x`.
  One axis override keeps it. The six groups remain independent; other properties
  such as `p:1 p-x:2 p-y:3` keep pairwise coverage.
- Only complete `lang-` / `!lang-` tag payloads ignore ASCII case.
  `cn("p:1@lang-zh-CN", "p:2@lang-zh-cn")` returns `"p:2@lang-zh-cn"`.
  `zh`, `zh-CN`, and `zh-Hans` stay separate. Other condition case, order, and
  repetition stay significant; the winner keeps its spelling.
- All `icon:value` tokens share the `icon` identity, including unsupported
  values: `cn("icon:bad icon:other icon:bad")` returns `"icon:bad"`. Bare `icon`
  has a separate keyword identity.
- Official `label-Nx`, `prose-Nx` and `heading-Nx` (N = 1…9), including `-mono`, form one group: same conditions,
  importance first, then last wins. Atomic metrics remain. Other bare names
  merge only with themselves; unknown declarations merge by prefix.
  No merger plugins/injection or DOM role/scheme merging.

`cn` generates no CSS and validates no values/conditions:
`cn("p:4", "p:invalid")` returns `"p:invalid"`, which emits nothing.
Check the [property reference](properties/index.md).

Pass raw fragments to one final `cn`: merging `filter:none!` and `brightness:50`
before adding `blur:2!` loses brightness; merging all three retains it.
Recipes preserve fragments until each element's final merge.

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

Any slot map uses multi-element mode; `root` has no special meaning. Resolvers
replace selections and append `className` independently. Pass caller `className`
to a resolver, not the top-level multi-element call.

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

`extend: notice` inherits that recipe. Omit `defaults` to inherit base styles;
explicit defaults must retain mode but may add slots. Use finite schemas and
one loaded `@teacss/classes` module for parent and child; duplicate modules
have separate recipe identities.

Deeply frozen `.config`, typed as `RecipeIntrospection`, includes inherited `anatomy`
(slot names; `[]` for single-element recipes), `variants` (choice names),
`defaultVariants` (boolean selections become `"true"` / `"false"`), and
`compoundVariantCount`.
