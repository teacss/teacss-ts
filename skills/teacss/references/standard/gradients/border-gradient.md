# `border-gradient`

Builds a generated border-image gradient from `border-g:*` and shared `g-*` component tokens. TeaCSS exposes it through several token prefixes, including the border-g:, g-to:, and border-g-to: forms.

Standard category: [gradients](index.md). Apply shared importance and suffix conditions through the [syntax reference](../../syntax.md).

## Value model

Rows summarize value families. Named forms and examples are safe spellings, not an exhaustive grammar; generic forms are prefix-specific.

| Form | Value families and representative spellings | Generic forms | Examples |
| --- | --- | --- | --- |
| `border-g:` | named forms `linear`, `radial`, `conic`, `repeating-linear`, `repeating-radial`, `repeating-conic` | no generic escape hatch | `border-g:linear`, `border-g:radial`, `border-g:conic` |
| `g-to:`, `border-g-to:` | named forms `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; variable `$name` (e.g. `$to`) | variable `$name` / `$name\|fallback` | `g-to:top`, `g-to:$to`, `g-to:right` |
| `g-angle:`, `border-g-angle:` | angles such as `0deg`, `45deg`, `-45deg`; variable `$name` (e.g. `$angle`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-angle:0deg`, `g-angle:$angle`, `g-angle:-45deg` |
| `g-from:`, `border-g-from:` | angles such as `0deg`, `45deg`, `-45deg`; variable `$name` (e.g. `$from`) | variable `$name` / `$name\|fallback` | `g-from:0deg`, `g-from:$from`, `g-from:-45deg` |
| `g-at:`, `border-g-at:` | named forms `center`, `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[50%_75%]`); variable `$name` (e.g. `$at`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-at:center`, `g-at:[50%_75%]`, `g-at:$at` |
| `g-pivot:`, `border-g-pivot:` | named forms `center`, `top`, `right`, `bottom`, `left`, `top-left`, `top-right`, `bottom-left`, `bottom-right`; arbitrary CSS `[value]` (e.g. `[50%_75%]`); variable `$name` (e.g. `$pivot`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-pivot:center`, `g-pivot:[50%_75%]`, `g-pivot:$pivot` |
| `g-shape:`, `border-g-shape:` | named forms `circle`, `ellipse`, `closest-side`, `closest-corner`, `farthest-side`, `farthest-corner`; arbitrary CSS `[value]` (e.g. `[circle_closest-side]`, `[40px_60%]`); variable `$name` (e.g. `$shape`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-shape:circle`, `g-shape:[circle_closest-side]`, `g-shape:$shape` |
| `g-in:`, `border-g-in:` | named forms `oklab`, `oklch`, `srgb`, `hsl`, `lch`, `hwb`, `lab`, `display-p3`, `rec2020`, `oklch-longer`, `hsl-shorter`, `lch-increasing`, `hwb-decreasing`; variable `$name` (e.g. `$in`) | variable `$name` / `$name\|fallback` | `g-in:oklab`, `g-in:$in`, `g-in:oklch` |
| `g-1-color:`, `g-2-color:`, `g-3-color:`, `g-4-color:`, `g-5-color:`, `g-6-color:`, `g-7-color:`, `g-8-color:`, `g-9-color:`, `border-g-1-color:`, `border-g-2-color:`, `border-g-3-color:`, `border-g-4-color:`, `border-g-5-color:`, `border-g-6-color:`, `border-g-7-color:`, `border-g-8-color:`, `border-g-9-color:` | palette `<family>-<step>` ([families and roles](../../palette.md)); named forms `transparent`, `current`, `black`, `white`; arbitrary CSS `[value]` (e.g. `[#0f766e]`); variable `$name` (e.g. `$color`) | arbitrary `[value]`, variable `$name` / `$name\|fallback`, CSS-wide keywords | `g-1-color:teal-500`, `g-1-color:[#0f766e]`, `g-1-color:$color` |
| `g-1-position:`, `g-2-position:`, `g-3-position:`, `g-4-position:`, `g-5-position:`, `g-6-position:`, `g-7-position:`, `g-8-position:`, `g-9-position:`, `border-g-1-position:`, `border-g-2-position:`, `border-g-3-position:`, `border-g-4-position:`, `border-g-5-position:`, `border-g-6-position:`, `border-g-7-position:`, `border-g-8-position:`, `border-g-9-position:` | percentages such as `0%`, `10%`, `50%`; lengths such as `24px`; arbitrary CSS `[value]` (e.g. `[24px]`); variable `$name` (e.g. `$position`) | arbitrary `[value]`, variable `$name` / `$name\|fallback` | `g-1-position:0%`, `g-1-position:[24px]`, `g-1-position:$position` |
| `g-1-angle:`, `g-2-angle:`, `g-3-angle:`, `g-4-angle:`, `g-5-angle:`, `g-6-angle:`, `g-7-angle:`, `g-8-angle:`, `g-9-angle:`, `border-g-1-angle:`, `border-g-2-angle:`, `border-g-3-angle:`, `border-g-4-angle:`, `border-g-5-angle:`, `border-g-6-angle:`, `border-g-7-angle:`, `border-g-8-angle:`, `border-g-9-angle:` | percentages such as `0%`, `10%`, `50%`; angles such as `0deg`, `180deg`, `0.5turn`; variable `$name` (e.g. `$position`) | variable `$name` / `$name\|fallback` | `g-1-angle:0%`, `g-1-angle:$position`, `g-1-angle:10%` |
| `g-1:`, `g-2:`, `g-3:`, `g-4:`, `g-5:`, `g-6:`, `g-7:`, `g-8:`, `g-9:`, `border-g-1:`, `border-g-2:`, `border-g-3:`, `border-g-4:`, `border-g-5:`, `border-g-6:`, `border-g-7:`, `border-g-8:`, `border-g-9:` | named forms `none` | no generic escape hatch | `g-1:none`, `g-2:none`, `g-3:none` |

## Notes

- Rule kind: `composer`
