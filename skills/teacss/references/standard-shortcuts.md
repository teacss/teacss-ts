# Standard Bare Tokens and Shortcuts

The Standard preset owns this complete no-colon vocabulary:

```txt
static relative absolute fixed sticky
hstack vstack center inline-center
truncate skeleton
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
backdrop-grayscale backdrop-invert backdrop-sepia
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

Do not infer other bare tokens from CSS keywords, values, or output layers.

| Family | Behavior |
| --- | --- |
| position names | set the matching `position` value |
| layout shortcuts | fixed flex layout expansions |
| `truncate` | fixed single-line overflow shortcut |
| `skeleton` | loading-placeholder shortcut |
| `mask-g-*` | additive mask-gradient activators |
| `divide-*` | physical child separators |
| `backdrop-*` | corresponding backdrop filter at `100%` |
| `space-*-reverse` | reverse the matching child-spacing axis |

Display, visibility, and box sizing remain explicit:

```txt
d:flex vis:hidden box-sizing:border-box
```

## Conditions and Overrides

Built-in shortcuts emit before ordinary utilities, so later normal property
utilities may override their declarations:

```txt
hstack flex-direction:column
truncate overflow:visible
```

Conditions and importance apply to the complete shortcut:

```txt
hstack@md truncate@hover vstack! hstack!@md
```

The four layout shortcuts are one mutually exclusive merge family under the
same condition and importance scope.

## Layout Shortcuts

| Token | Expansion |
| --- | --- |
| `hstack` | `d:flex flex-direction:row align-items:center` |
| `vstack` | `d:flex flex-direction:column` |
| `center` | `d:flex align-items:center justify-content:center` |
| `inline-center` | `d:inline-flex align-items:center justify-content:center` |

Compose spacing, size, wrapping, alignment overrides, and breakpoints with
ordinary utilities:

```html
<div class="hstack gap:2x flex-wrap:wrap">...</div>
<div class="vstack flex-direction:row@md gap:3x">...</div>
```

There are no shortcut-specific size or breakpoint variants.

## Truncate

`truncate` expands to:

```txt
overflow:hidden text-overflow:ellipsis white-space:nowrap
```

It still needs constrained inline space:

```html
<p class="truncate w:full max-w:[260px]">...</p>
```

It is single-line only. There is no `text-truncate` or `truncate:<value>`.
The separate `text-overflow:truncate` composite emits in the normal utilities
layer.

## Skeleton

`skeleton` visually resets existing placeholder markup, hides its direct
children and pseudo-elements, blocks interaction, and applies the Standard skeleton
animation.

- Empty skeletons become blocks with height `3x`.
- `[data-inline-skeleton]` uses line height `1` and the Standard sans family.
- Compose ordinary width, height, and radius utilities for shape.
- The shortcut supplies no loading or accessibility semantics.

Provide those semantics in markup:

```html
<div role="status" aria-busy="true" aria-label="Loading account summary">
  <div aria-hidden="true">
    <span class="skeleton w:[48px] h:[48px] radius:full"></span>
    <span class="skeleton w:[72%]"></span>
  </div>
</div>
```

There are no built-in `skeleton:*` size, color, or shape variants.

## Preflight and Element Resets

Preflight is automatic baseline CSS, not a class. `reset:<profile>` utilities
are element-local profiles, not shortcuts or a generic `all` reset. Read
[Standard preset](standard-preset.md#preflight-and-resets) for preflight modes
and [reset](standard/bases/reset.md) for the current profile vocabulary.
