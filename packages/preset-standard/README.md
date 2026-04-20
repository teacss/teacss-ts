# @teacss/preset-standard

Standard preset for TeaCSS.

## Spacing

Controls `padding` and `margin`. Syntax: `{prefix}{direction}:{value}`

### Prefixes

| Prefix | Property |
|--------|----------|
| `p`    | `padding` |
| `m`    | `margin`  |

### Directions

| Suffix | CSS property suffix |
|--------|---------------------|
| _(none)_ | (all sides) |
| `x`  | `-inline` |
| `y`  | `-block` |
| `t`  | `-top` |
| `r`  | `-right` |
| `b`  | `-bottom` |
| `l`  | `-left` |
| `s`  | `-inline-start` |
| `e`  | `-inline-end` |
| `bs` | `-block-start` |
| `be` | `-block-end` |
| `is` | `-inline-start` |
| `ie` | `-inline-end` |

### Value types

| Value | Example | Output |
|-------|---------|--------|
| Number (spacing multiplier) | `p:4` | `padding: calc(var(--spacing) * 4)` |
| Decimal | `p:0.5` | `padding: calc(var(--spacing) * 0.5)` |
| Fraction | `p:1/2` | `padding: calc(var(--spacing) * 0.5)` |
| Zero | `p:0` | `padding: 0` |
| Theme token | `p:1x` | `padding: var(--spacing-1x)` |
| CSS variable (`$name`) | `p:$gap` | `padding: var(--gap)` |
| CSS variable (bracket) | `p:[--gap]` | `padding: var(--gap)` |
| Explicit unit | `p:10px` | `padding: 10px` |
| `auto` | `m:auto` | `margin: auto` |

### Negative values

Prefix the entire token with `-` to negate:

```
-m:4    → margin: calc(calc(var(--spacing) * 4) * -1)
-mx:1x  → margin-inline: calc(var(--spacing-1x) * -1)
-m:$gap → margin: calc(var(--gap) * -1)
```
