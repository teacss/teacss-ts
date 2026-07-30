# Standard Preset

This page explains shared conventions. A focused
[property reference](standard/index.md) is the authority for each prefix,
accepted value family, status, and browser gate.

## Lookup Rules

- Search a focused property file directly when the CSS property is known.
- Search the Standard tree for an exact backticked form when only a TeaCSS
  prefix is known.
- Open a category index for cross-property composition or exploration.
- Never infer a prefix from a CSS property name.
- Never assume two prefixes on the same property accept identical values.

The coverage page lists unprovided W3C properties; it is not implemented
vocabulary.

## Shared Value Forms

Each focused row may allow some of:

| Form | Example |
| --- | --- |
| named or theme value | `d:flex`, `p:2x` |
| rule-owned number or unit | `p:4`, `w:10px` |
| fraction | `w:1/2` |
| arbitrary CSS | `w:[calc(100%_-_1rem)]` |
| variable | `w:$size` |
| variable fallback | `w:$size|10rem` |
| CSS-wide keyword | `w:inherit` |

The CSS-wide keywords are `inherit`, `initial`, `revert`, `revert-layer`, and
`unset`. Support for these forms is prefix-specific, as are negative values,
percentages, `auto`, `none`, fractions, units, and CSS math.

Palette values and opacity live in [palette](palette.md). Bracket and variable
encoding live in [syntax](syntax.md).

## Direction Suffixes

| Suffix | Axis or edge |
| --- | --- |
| `x`, `y` | physical horizontal, vertical |
| `a`, `c` | logical inline, block |
| `s`, `e` | inline start, end |
| `u`, `n` | block start, end |
| `t`, `r`, `b`, `l` | physical edges |

Examples:

```txt
p-x:4 p-a:4 m-n:2 i-t:0 scroll-m-s:4
border-u-color:red-500
```

Compact physical aliases such as `pt:` and `mt:` are not Standard utilities.
Logical corners use `ss`, `se`, `es`, and `ee`; confirm the focused property
before choosing one.

## Bare Utilities

Official no-colon tokens are a closed vocabulary. Read
[Standard shortcuts](standard-shortcuts.md) for the exact inventory and
behavior. Do not convert CSS keywords into bare utilities.

## Preflight and Resets

The Standard preset emits foundational preflight and theme variables by
default:

- default / `preflight: true`: reset and all theme variables;
- `preflight: "on-demand"`: reset and only referenced theme variables;
- `preflight: false`: neither preflight output.

Element-local `reset:<profile>` utilities remain available even when preflight
is disabled. They are explicit profiles, not a generic CSS `all` reset. Open
[reset](standard/bases/reset.md) for the current profile vocabulary.

## Gradient Composition

Gradients share state across background, border, and mask composers. Start from
the [gradient category guide](standard/gradients/index.md), then open the one
focused background, border, mask, or edge page needed.

## Tailwind Translation

Translate intent, then confirm the focused TeaCSS property:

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

Do not copy Tailwind syntax or assume every Tailwind shorthand has one TeaCSS
alias.

Preset authors may import shared value constants from
`@teacss/preset-standard/constants`; application code normally does not need
them.
