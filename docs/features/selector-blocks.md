# Selector Blocks

## Status

Draft feature note capturing the current v0 direction for pseudo, relation, and part selector syntax.

## Goal

Keep TeaCSS v0 property-first and preserve `property:value` as the only use of `:` inside declarations, while replacing the current pseudo variant surface with a smaller block-based selector syntax.

## Principles

- `:` stays reserved for `key:value` declarations.
- Selector semantics live in the block head, not in declaration tokens.
- The public syntax surface should stay small and predictable.
- Parameter slots only carry either stable, bounded parameters or native selector-function arguments on a very small closed set.
- Relation labels use `/label`.
- Parameterized blocks use `-[param]`.

## Syntax Shape

TeaCSS v0 adopts three selector block layers:

```txt
<block>(...)
<block>/<label>(...)
<block>-[<param>](...)
```

The declaration body always stays in normal TeaCSS `key:value` form.

## 1. High-Frequency Built-In Blocks

Built-in blocks cover the most common interaction states and pseudo-elements.

```txt
hover(bg:red)
focus(ring:2)
active(opacity:80)
disabled(cursor:not-allowed)
checked(bg:primary)
open(display:block)

before(content:[""] display:block)
after(content:[""])
placeholder(c:gray)
selection(bg:yellow)
marker(c:red)
```

Initial built-in block set:

- `hover`
- `focus`
- `active`
- `disabled`
- `checked`
- `open`
- `before`
- `after`
- `placeholder`
- `selection`
- `marker`

## 2. High-Frequency Composite Relation Blocks

Composite relation blocks cover the common `group-*` and `peer-*` cases directly, without introducing nested block syntax.

```txt
group-hover(bg:red)
group-focus(ring:2)
group-hover/card(bg:red)

peer-hover(border:red)
peer-focus(border:red)
peer-focus/field(border:red)
peer-checked(bg:green)
peer-disabled(opacity:50)
```

Initial composite relation block set:

- `group-hover`
- `group-focus`
- `peer-hover`
- `peer-focus`
- `peer-checked`
- `peer-disabled`

Labels are carried with `/label` on the complete block name:

```txt
group-hover/card(bg:red)
peer-focus/field(border:red)
```

This is preferred over forms such as:

```txt
group(card-hover(...))
group/card-hover(...)
group-hover-[card](...)
```

because the block name remains stable and the label stays a simple modifier on that block.

## 3. Parameterized Blocks For Stable Extra Cases

Parameterized blocks are reserved for stable, bounded parameters, plus a very small closed set of native selector-function blocks.

```txt
nth-[2n+1](bg:red)
nth-last-[2](opacity:60)
nth-of-type-[odd](bg:slate-5)
nth-last-of-type-[2n](c:red)

part-[header](p:1x)
part-[icon](size:4)

has-[.active](border:red)
not-[:disabled](opacity:60)
where-[.dialog](p:1x)
is-[:focus-visible](ring:2)
```

Initial parameterized block set:

- `nth-[<an+b>]`
- `nth-last-[<an+b>]`
- `nth-of-type-[<an+b>]`
- `nth-last-of-type-[<an+b>]`
- `part-[<name>]`
- `has-[<selector>]`
- `not-[<selector>]`
- `where-[<selector>]`
- `is-[<selector>]`

These parameters are considered stable because they represent:

- structural formulas such as `2n+1`
- stable part names such as `header`
- native CSS selector-function arguments on a small, explicit allowlist

## Deliberately Excluded From v0 Core Syntax

The following are intentionally not part of the v0 public selector block surface:

- prefix-style pseudo syntax such as `hover:bg:red`
- nested selector block forms such as `group(hover(bg:red))`
- arbitrary selector blocks as a first-class public syntax beyond the explicit `has` / `not` / `where` / `is` blocks above
- first-class `parent-*` and `previous-*` relation blocks

This keeps the feature surface small and prevents the syntax from drifting back into a full selector DSL.

## Lowering Strategy

The public block syntax can be lowered to the current internal pseudo implementation before extraction or generation.

Examples:

```txt
hover(bg:red p:1x)
=> hover:bg:red hover:p:1x

group-hover/card(bg:red)
=> group-hover/card:bg:red

nth-[2n+1](bg:red)
=> nth-[2n+1]:bg:red

part-[header](p:1x)
=> part-[header]:p:1x

has-[.active](border:red)
=> has-[.active]:border:red

not-[:disabled](opacity:60)
=> not-[:disabled]:opacity:60
```

This allows TeaCSS to expose a cleaner v0 syntax while continuing to reuse the current pseudo engine internally during the transition.

## Why This Direction

- It preserves `key:value` as the core declaration model.
- It removes the need for a growing family of pseudo prefix utilities.
- It gives common cases concise syntax without introducing nested selector blocks.
- It keeps labels and parameters visually distinct.
- It provides a practical migration path from the current implementation.