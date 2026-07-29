# `background-gradient`

Builds a generated background gradient from `bg-g:*` and shared `g-*` component tokens. TeaCSS exposes it through several token prefixes, including the bg-g:, g-to:, and bg-g-to: forms.

Standard category: [gradients](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `bg-g:` | named forms `linear`, `radial`, `conic`, `repeating-linear`, `repeating-radial`, `repeating-conic` | no generic escape hatch | `bg-g:linear`, `bg-g:radial`, `bg-g:conic` |
| `g-to:`, `bg-g-to:` | named forms `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; variable `$name` (e.g. `$to`) | variable `$name` / `$name\|fallback` | `g-to:top`, `g-to:$to`, `g-to:right` |
| `g-angle:`, `bg-g-angle:` | angles such as `0deg`, `45deg`, `-45deg`; variable `$name` (e.g. `$angle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-angle:0deg`, `g-angle:$angle`, `g-angle:-45deg` |
| `g-from:`, `bg-g-from:` | angles such as `0deg`, `45deg`, `-45deg`; variable `$name` (e.g. `$from`) | variable `$name` / `$name\|fallback` | `g-from:0deg`, `g-from:$from`, `g-from:-45deg` |
| `g-at:`, `bg-g-at:` | named forms `center`, `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[50%_75%]`); variable `$name` (e.g. `$at`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-at:center`, `g-at:[50%_75%]`, `g-at:$at` |
| `g-pivot:`, `bg-g-pivot:` | named forms `center`, `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[50%_75%]`); variable `$name` (e.g. `$pivot`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-pivot:center`, `g-pivot:[50%_75%]`, `g-pivot:$pivot` |
| `g-shape:`, `bg-g-shape:` | named forms `circle`, `ellipse`, `closest-side`, `closest-corner`, `farthest-side`, `farthest-corner`; arbitrary CSS `[value]` (e.g. `[circle_closest-side]`, `[40px_60%]`); variable `$name` (e.g. `$shape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-shape:circle`, `g-shape:[circle_closest-side]`, `g-shape:$shape` |
| `g-in:`, `bg-g-in:` | named forms `oklab`, `oklch`, `srgb`, `hsl`, `lch`, `hwb`, `lab`, `display-p3`, `rec2020`, `oklch-longer`, `hsl-shorter`, `lch-increasing`, `hwb-decreasing`; variable `$name` (e.g. `$in`) | variable `$name` / `$name\|fallback` | `g-in:oklab`, `g-in:$in`, `g-in:oklch` |
| `g-1-color:`, `g-2-color:`, `g-3-color:`, `g-4-color:`, `g-5-color:`, `g-6-color:`, `g-7-color:`, `g-8-color:`, `g-9-color:`, `bg-g-1-color:`, `bg-g-2-color:`, `bg-g-3-color:`, `bg-g-4-color:`, `bg-g-5-color:`, `bg-g-6-color:`, `bg-g-7-color:`, `bg-g-8-color:`, `bg-g-9-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#0f766e]`); variable `$name` (e.g. `$color`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `g-1-color:teal-500`, `g-1-color:[#0f766e]`, `g-1-color:$color` |
| `g-1-position:`, `g-2-position:`, `g-3-position:`, `g-4-position:`, `g-5-position:`, `g-6-position:`, `g-7-position:`, `g-8-position:`, `g-9-position:`, `bg-g-1-position:`, `bg-g-2-position:`, `bg-g-3-position:`, `bg-g-4-position:`, `bg-g-5-position:`, `bg-g-6-position:`, `bg-g-7-position:`, `bg-g-8-position:`, `bg-g-9-position:` | percentages such as `0%`, `10%`, `50%`; lengths such as `24px`; arbitrary CSS `[value]` (e.g. `[24px]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-1-position:0%`, `g-1-position:[24px]`, `g-1-position:$position` |
| `g-1-angle:`, `g-2-angle:`, `g-3-angle:`, `g-4-angle:`, `g-5-angle:`, `g-6-angle:`, `g-7-angle:`, `g-8-angle:`, `g-9-angle:`, `bg-g-1-angle:`, `bg-g-2-angle:`, `bg-g-3-angle:`, `bg-g-4-angle:`, `bg-g-5-angle:`, `bg-g-6-angle:`, `bg-g-7-angle:`, `bg-g-8-angle:`, `bg-g-9-angle:` | percentages such as `0%`, `10%`, `50%`; angles such as `0deg`, `180deg`, `0.5turn`; variable `$name` (e.g. `$position`) | variable `$name` / `$name\|fallback` | `g-1-angle:0%`, `g-1-angle:$position`, `g-1-angle:10%` |
| `g-1:`, `g-2:`, `g-3:`, `g-4:`, `g-5:`, `g-6:`, `g-7:`, `g-8:`, `g-9:`, `bg-g-1:`, `bg-g-2:`, `bg-g-3:`, `bg-g-4:`, `bg-g-5:`, `bg-g-6:`, `bg-g-7:`, `bg-g-8:`, `bg-g-9:` | named forms `none` | no generic escape hatch | `g-1:none`, `g-2:none`, `g-3:none` |

## Notes

- Rule kind: `composer`
