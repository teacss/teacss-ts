# XL Breakpoint Width Migration

The Standard preset narrows `theme.breakpoint.xl` from `1640px` to `1440px` in
0.4.2. The four other named widths — `xs` 520px, `sm` 768px, `md` 1024px, and
`lg` 1280px — are unchanged.

1640px sat above the 1440-class width most desktop displays report, so the
widest named tier described a viewport that rarely arrived. Layouts written
against `@xl` now take effect on the displays they were meant for.

## What changes

Every surface that reads the named width follows the theme:

| Surface | Before | After |
| --- | --- | --- |
| `@xl` | `@media (min-width: 1640px)` | `@media (min-width: 1440px)` |
| `@max-xl` | `@media (max-width: 1640px)` | `@media (max-width: 1440px)` |
| `@screen xl` | `(min-width: 1640px)` | `(min-width: 1440px)` |
| `@screen at-xl` | `(min-width: 1640px)` | `(min-width: 1440px)` |
| `@screen lt-xl` | `(max-width: 1639.9px)` | `(max-width: 1439.9px)` |
| `@screen at-lg` | `(min-width: 1280px) and (max-width: 1639.9px)` | `(min-width: 1280px) and (max-width: 1439.9px)` |
| `--breakpoint-xl` | `1640px` | `1440px` |

`at-lg` is in that list because an `at-` range is bounded by the next width
above it, so narrowing `xl` moves where the `lg` tier stops. It is the one
surface that changes without naming `xl`.

Viewports from 1440px to 1639px now match `@xl` where they previously matched
`@lg` alone. Review any layout whose `@lg` tier assumed it owned that range —
a `@lg` declaration an `@xl` one overrides now stops applying 200px earlier.

## Keeping the previous width

Set the value back in the CSS entry; nothing else about the condition changes:

```css
@custom {
  --breakpoint-xl: 1640px;
}
```

An application that already declares its own `xl` is unaffected by this
release, because a configured theme value has always won over the preset
default.

## Checklist

1. Search sources for `@xl`, `@max-xl`, and `@screen` lines naming `xl` or
   `at-lg` — the latter reads the `xl` width for its upper bound.
2. Rebuild and diff the generated CSS. Only the `xl` widths move, in the `xl`
   media queries and in the bound `at-lg` closes on; the declarations inside
   them are untouched.
3. Check layouts at 1440–1639px, the range that changes tier.
