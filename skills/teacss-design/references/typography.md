# Typography

The three type scales are index-aligned. `font-size:5x`, `line-height:5x`,
and `letter-spacing:5x` are designed to be used together, and the tracking
ladder tightens as the size grows, which is what display type needs. Reach
for a matching index first and only break the pairing for a deliberate
effect.

| Step | Size | Line height | Tracking |
| --- | --- | --- | --- |
| `1x` | 0.75rem | 1rem | 0.0025em |
| `2x` | 0.875rem | 1.25rem | 0em |
| `3x` | 1rem | 1.5rem | 0em |
| `4x` | 1.125rem | 1.625rem | -0.0025em |
| `5x` | 1.25rem | 1.75rem | -0.005em |
| `6x` | 1.5rem | 1.875rem | -0.00625em |
| `7x` | 1.75rem | 2.25rem | -0.0075em |
| `8x` | 2.25rem | 2.5rem | -0.01em |
| `9x` | 3.75rem | 3.75rem | -0.025em |

## Roles

Give every piece of text a role, then use that role's tokens everywhere. Five
or six roles cover most product interfaces; a seventh usually means two roles
are fighting.

| Role | Tokens |
| --- | --- |
| Display | `font-size:9x line-height:9x letter-spacing:9x font-weight:7x` |
| Page title | `font-size:8x line-height:8x letter-spacing:8x font-weight:6x` |
| Section title | `font-size:6x line-height:6x letter-spacing:6x font-weight:6x` |
| Card title | `font-size:4x line-height:4x font-weight:6x` |
| Body | `font-size:3x line-height:3x` |
| Secondary body | `font-size:2x line-height:2x text-color:gray-900` |
| Label | `font-size:2x line-height:2x font-weight:5x` |
| Caption or meta | `font-size:1x line-height:1x text-color:gray-900` |
| Code | `font-family:mono font-size:2x` |

Weight carries emphasis inside a role: `font-weight:4x` normal,
`font-weight:5x` for UI emphasis such as labels and active navigation,
`font-weight:6x` for headings. `font-weight:7x` and above is a display
decision, not a hierarchy tool — at body sizes it reads as shouting.

Heading level is a document-structure decision, not a size decision. Keep the
correct `h1`–`h6` for semantics and apply `reset-heading` plus the role
tokens when the visual size differs from the level.

## Line length and wrapping

- Constrain running text to 60–75 characters: `max-w:[65ch]`. Long lines are
  the most common readability failure in wide layouts.
- `text-wrap:balance` on headings and short multi-line labels — it evens the
  lines and prevents a single orphan word.
- `text-wrap:pretty` on paragraphs — it fixes the last-line orphan without
  reflowing the whole block.
- `text-wrap:nowrap` on controls whose label must never break, paired with a
  layout that gives them room.
- For unbroken strings such as URLs, tokens, or IDs use
  `overflow-wrap:break-word`; reserve `word-break:break-all` for content
  that has no word boundaries at all.

## Truncation

Truncation is a layout promise: the text must be reachable another way
(tooltip, detail view, expandable row).

```html
<p class="truncate max-w:[24ch]">A very long single-line value</p>
<p class="line-clamp:2">A summary clamped to two lines.</p>
```

`truncate` only produces a visible ellipsis when the inline space is actually
constrained — inside a flex child also set `min-w:0`, or the child refuses to
shrink and nothing truncates. `line-clamp:N` is the multi-line composite.

## Numerals and optical details

- `font-variant-numeric:tabular-nums` for anything that updates in place or
  aligns in a column: tables, timers, counters, prices. Proportional figures
  make columns jitter.
- `font-variant-numeric:slashed-zero` where a zero and a capital O must not be
  confused, such as identifiers and serial numbers.
- Uppercase labels need looser tracking: `text-transform:uppercase font-size:1x letter-spacing:wide`.
- Trim the font's built-in leading when a heading must sit at an exact
  distance from a rule or an icon:
  `text-box-trim:trim-both text-box-edge:[cap_alphabetic]`.
- `font-smoothing:antialiased` is a targeted fix for light text on dark
  surfaces, not a global default; applied everywhere it thins body text.

## Fields and small text

- Native controls inherit nothing useful; the reset profiles restore a blank
  slate — `reset-input`, `reset-textarea`, `reset-select`, and
  `reset-button` — after which the role tokens apply normally.
- Keep interactive text inputs at `font-size:3x` (1rem). Anything smaller
  triggers zoom-on-focus on iOS.
- `font-size:1x` is the floor for readable UI text, and only for short,
  low-stakes labels. Dense data tables should shrink spacing before they
  shrink type.

## Fonts

The theme families are `sans`, `classic` (serif), and `mono` — Standard names
the serif stack `classic` so it does not shadow the CSS generic. Register an
application typeface in the CSS entry as `--font-family-<name>` and then use
`font-family:<name>`; do not inline a font stack in an arbitrary value at
every call site.

One family for the interface plus one monospace for code is a complete
system. A second display family must earn its place at large sizes only.

## Checks

- Every text element belongs to a named role, and roles use matching scale
  indexes.
- Running text is measure-constrained; headings balance, paragraphs are
  pretty.
- Aligned or live numbers are tabular.
- Truncated text has another route to the full value.
- Heading levels are correct independently of heading sizes.
