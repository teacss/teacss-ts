# Standard Preset

Use this reference for conventions shared by the Standard preset. For a
property's public prefixes, value families, generic forms, rule kind, stability
tier, or browser gate, start from the
[Standard property index](standard/index.md).

## Contents

- [Lookup Workflow](#lookup-workflow)
- [Vocabulary Principle](#vocabulary-principle)
- [Shared Value Forms](#shared-value-forms)
- [Direction Vocabulary](#direction-vocabulary)
- [Preset-Level Behavior](#preset-level-behavior)
- [Tailwind Translation Pattern](#tailwind-translation-pattern)

## Lookup Workflow

1. Open the [Standard property index](standard/index.md).
2. Choose the category that owns the CSS concern.
3. Open only the needed property file.
4. Check its prefix-specific value families, generic forms, representative
   spellings, and non-default status.

Do not infer a TeaCSS prefix from a CSS property name. Do not infer that a value
accepted by one prefix is accepted by another prefix on the same page.

The focused property references summarize the current Standard vocabulary for
AI use. Named forms and examples are safe spellings rather than an exhaustive
grammar; prefix-specific generic forms show where values may be authored. The
[coverage reference](coverage.md) also lists planned and unsupported W3C
properties and must not be treated as implemented vocabulary.

## Vocabulary Principle

TeaCSS prefers explicit one-prefix-to-one-property mappings. If brevity makes
the emitted CSS harder to predict, use the clearer spelling.

```txt
bg-color:red-500       background-color
text-color:slate-950   color
font-weight:bold       font-weight
grid-columns:3         grid-template-columns
position-area:top      position-area
```

Official bare tokens form a closed, preset-owned vocabulary. CSS keywords do
not automatically become bare utilities. Read
[Standard shortcuts](standard-shortcuts.md) for the complete shortcut and bare
token inventory.

Property value data is also exported from
`@teacss/preset-standard/constants`. Its `*Values` exports contain the common
values owned by each property family; `globalKeywords` is separate. The
`multiplierKeywords` export contains `1x` through `9x`; the misspelled
`multiplerKeywords` name remains only as a deprecated compatibility alias.

## Shared Value Forms

The property reference decides which forms are supported for each prefix:

| Form | Example | Meaning |
| --- | --- | --- |
| Authored keyword or theme value | `d:flex`, `p:2x` | A finite value documented for that prefix |
| Numeric or unit value | `p:4`, `w:10px` | A rule-owned numeric grammar; scaling and sign rules vary |
| Fraction | `w:1/2` | Available only when the property reference lists it |
| Arbitrary value | `w:[calc(100%_-_1rem)]` | Literal CSS grammar; `_` represents a space |
| CSS variable | `w:$size` | Emits `var(--size)` |
| Variable fallback | `w:$size|10rem` | Emits `var(--size, 10rem)` |
| CSS-wide keyword | `w:inherit` | Available only when the prefix marks global support as `yes` |

The five CSS-wide keywords are `inherit`, `initial`, `revert`,
`revert-layer`, and `unset`. Their presence is property-specific. Arbitrary,
variable, and global support can also differ between prefixes grouped on one
property page, so use the prefix-specific table rather than the page summary.

Negative values stay on the value side, but only properties that allow
negative values accept them. The same restriction applies to percentages,
`auto`, `none`, fractions, direct units, and CSS math.

Read [syntax](syntax.md) for bracket parsing and variable syntax,
[palette](palette.md) for named colors and opacity, and
[responsive design](responsive.md) for breakpoint and container suffixes.

## Direction Vocabulary

Directional families share these conventions unless their property reference
states otherwise:

| Suffix | Meaning |
| --- | --- |
| `x`, `y` | Physical horizontal and vertical axes |
| `a`, `c` | Logical inline and block axes |
| `s`, `e` | Inline start and inline end |
| `u`, `n` | Block start and block end |
| `t`, `r`, `b`, `l` | Physical top, right, bottom, and left |

Examples include `p-x:4`, `p-a:4`, `m-n:2`, `i-t:0`,
`scroll-m-s:4`, and `border-u-color:red-500`. Compact physical aliases such
as `pt:` and `mt:` are not Standard preset utilities.

Logical corner utilities use `ss`, `se`, `es`, and `ee` for
start-start, start-end, end-start, and end-end. Read the matching border or
corner property file before choosing a directional spelling.

## Preset-Level Behavior

The Standard preset emits a foundational preflight by default. It establishes
the shared box model and document-root or shadow-host defaults, then emits
theme variables. Element-local `reset:*` profiles are explicit utilities, not
the preflight and not a generic CSS `all` reset. Read the
[reset property reference](standard/bases/reset.md) for the current profiles
and generated declarations.

Programmatic `preflight: "on-demand"` retains the foundational reset while
limiting theme variables to those referenced by generated utilities or the
reset. `preflight: false` disables reset and theme preflights; explicit
`reset:*` utilities can still generate their element-specific declarations.

Generated gradients have shared, surface, and mask-family state, so they need
more than a single prefix lookup. Start from the
[Standard gradients index](standard/gradients/index.md) and open only the
background, border, mask, or edge reference needed.

## Tailwind Translation Pattern

Translate the intent, then confirm the TeaCSS property reference:

```txt
p-4                 -> p:4
-mt-2               -> m-t:-2
bg-red-500          -> bg-color:red-500
text-slate-950      -> text-color:slate-950
hover:bg-red-600    -> bg-color:red-600@hover
md:p-4              -> p:4@md
w-[50%]             -> w:[50%]
size-4              -> w:4 h:4
```

Never copy Tailwind syntax or assume a Tailwind shorthand has one TeaCSS alias.
