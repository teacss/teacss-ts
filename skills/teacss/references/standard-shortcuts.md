# Standard Shortcuts, Bare Tokens, And Resets

The Standard preset keeps its no-colon vocabulary finite. Only names listed in
this reference may be used as bare classes; do not infer a bare class from a
CSS keyword or property value.

## Complete Bare-token Inventory

```txt
static relative absolute fixed sticky
hstack vstack center inline-center
truncate skeleton
mask-g-linear mask-g-radial mask-g-conic
divide-x divide-y
backdrop-grayscale backdrop-invert backdrop-sepia
space-x-reverse space-y-reverse space-a-reverse space-c-reverse
```

These names do not all have the same implementation kind:

| Bare tokens | Meaning |
| --- | --- |
| `static`, `relative`, `absolute`, `fixed`, `sticky` | set `position` to the same keyword |
| `hstack`, `vstack`, `center`, `inline-center` | fixed layout shortcuts |
| `truncate` | fixed single-line overflow shortcut |
| `skeleton` | fixed loading-placeholder shortcut |
| `mask-g-linear`, `mask-g-radial`, `mask-g-conic` | enable additive generated-mask layers |
| `divide-x`, `divide-y` | create `1px` physical right-side or bottom-side child separators |
| `backdrop-grayscale`, `backdrop-invert`, `backdrop-sepia` | apply the corresponding backdrop filter at `100%`; explicit `:100` forms also exist |
| `space-x-reverse`, `space-y-reverse`, `space-a-reverse`, `space-c-reverse` | reverse the matching physical or logical child-spacing axis |

Display, visibility, and box sizing are not bare:

```txt
d:flex
d:grid
vis:hidden
box-sizing:border-box
```

## Shortcut Conditions And Overrides

Built-in shortcuts emit in the `shortcuts` layer. Ordinary property utilities
emit later and can override non-important shortcut declarations:

```txt
hstack gap:3x
hstack flex-direction:column
inline-center d:block justify-content:end
truncate overflow:visible
```

A condition or important suffix on a shortcut applies to the complete
expansion:

```txt
hstack@md
truncate@hover
vstack!
skeleton@md
hstack!@md
```

The four layout shortcuts are one mutually exclusive merge family when their
condition and importance scopes are equal. Repeating the same shortcut keeps
one copy, and the later equally scoped layout shortcut replaces the earlier
one.

## Layout Shortcuts

| Shortcut | Exact expansion | Use |
| --- | --- | --- |
| `hstack` | `d:flex flex-direction:row align-items:center` | horizontal flex row with centered cross-axis items |
| `vstack` | `d:flex flex-direction:column` | vertical flex column |
| `center` | `d:flex align-items:center justify-content:center` | block flex container centered on both axes |
| `inline-center` | `d:inline-flex align-items:center justify-content:center` | inline flex container centered on both axes |

Spacing, size, wrapping, and responsive behavior remain ordinary utilities:

```html
<div class="hstack gap:2x flex-wrap:wrap">
  ...
</div>

<div class="vstack flex-direction:row@md gap:3x">
  ...
</div>

<div class="center min-h:[12rem]">
  ...
</div>

<span class="inline-center min-h:[2rem]">
  ...
</span>
```

There are no built-in gap, size, alignment, wrapping, or breakpoint variants
of these shortcut names.

## Truncate

The bare `truncate` shortcut is exactly:

```txt
overflow:hidden
text-overflow:ellipsis
white-space:nowrap
```

Use it on an element whose inline space can actually become constrained:

```html
<p class="truncate w:full max-w:[260px]">
  A long interface label that must stay on one line.
</p>
```

It is single-line truncation only. There is no `text-truncate`,
`truncate:<value>`, or built-in multiline variant. The separate composite
utility `text-overflow:truncate` remains available in the ordinary utilities
layer.

## Skeleton

The bare `skeleton` shortcut turns existing placeholder markup into a visual,
non-interactive loading surface. Its exact TeaCSS expansion is:

```txt
radius:1x
border-style:none!
bg-image:none!
bg-clip:border-box!
shadow:none!
box-decoration-break:clone!
text-color:transparent!
outline-style:none!
user-select:none!
pointer-events:none!
cursor:default!
animation:skeleton!

vis:hidden!@::after
vis:hidden!@::before
vis:hidden!@>*

d:block@empty
h:3x@empty

radius-l:inherit@[:where(:first-child)]
radius-r:inherit@[:where(:nth-last-child(2))]

line-height:1@[:where([data-inline-skeleton])]
font-family:sans@[:where([data-inline-skeleton])]
```

Behavior:

- an empty skeleton becomes a block with height `3x`;
- direct children plus `::before` and `::after` are hidden;
- `[data-inline-skeleton]` uses line height `1` and the Standard sans family;
- matching first and second-to-last children inherit the corresponding edge
  radii;
- visual reset, animation, selection, pointer, and cursor declarations marked
  with `!` are intentionally important;
- the `skeleton` animation alternates between the Standard gray loading
  colors.

CSS supplies only the visual behavior. Add loading and accessibility semantics
to the component:

```html
<div role="status" aria-busy="true" aria-label="Loading account summary">
  <div aria-hidden="true">
    <span class="skeleton w:[48px] h:[48px] radius:full"></span>
    <span class="skeleton w:[72%]"></span>
  </div>
</div>
```

For a text-shaped inline placeholder:

```html
<span class="skeleton" data-inline-skeleton aria-hidden="true">
  Loading label
</span>
```

The shortcut does not create `aria-busy`, `aria-hidden`, `inert`, a status
role, or replacement content. There are no built-in `skeleton:*` size, color,
or shape variants; compose ordinary size and radius utilities instead.

## Foundational Preflight

Preflight is automatic Standard-preset baseline CSS, not a shortcut and not a
class. With the default preflight enabled, it emits these exact foundations:

```css
:where(*),
:where(*)::before,
:where(*)::after {
  box-sizing: border-box;
}

::backdrop {
  box-sizing: border-box;
}

:where(*) {
  margin: 0;
  padding: 0;
  border: 0 solid;
}

:where(html, :host) {
  line-height: 1.5;
  -webkit-text-size-adjust: 100%;
  tab-size: 4;
  font-family: var(
    --font-family-sans,
    ui-sans-serif,
    system-ui,
    sans-serif,
    "Apple Color Emoji",
    "Segoe UI Emoji",
    "Segoe UI Symbol",
    "Noto Color Emoji"
  );
  font-feature-settings: normal;
  font-variation-settings: normal;
  -webkit-tap-highlight-color: transparent;
}
```

The theme preflight also emits the Standard CSS variables. Programmatic preset
options behave as follows:

| Option | Reset preflight | Theme variables |
| --- | --- | --- |
| default / `preflight: true` | emitted | emitted |
| `preflight: "on-demand"` | emitted | only variables referenced by generated utilities or the reset |
| `preflight: false` | disabled | disabled |

`preflight: false` does not disable explicit `reset:<profile>` utilities.
Those utilities still emit their element-local declarations.

## Element Reset Profiles

`reset:<profile>` affects only the element carrying the class. It does not
select an HTML tag or descendants and does not provide a generic `all` reset.

### Headings and links

| Profile | Exact declarations |
| --- | --- |
| `reset:h1` | `font:unset` |
| `reset:h2` | `font:unset` |
| `reset:h3` | `font:unset` |
| `reset:h4` | `font:unset` |
| `reset:h5` | `font:unset` |
| `reset:h6` | `font:unset` |
| `reset:a` | `color:inherit; text-decoration:none` |

The preflight already clears heading margin. `reset:a` removes browser link
color and decoration while keeping the surrounding text color.

### Controls

Every control profile below includes:

```css
-webkit-appearance: none;
appearance: none;
border-radius: 0;
background: none;
color: inherit;
font: inherit;
font-weight: normal;
font-style: normal;
letter-spacing: inherit;
text-indent: initial;
```

Each then supplies these exact profile-specific declarations:

| Profile | Additional declarations |
| --- | --- |
| `reset:button` | `display:inline-block; text-align:inherit` |
| `reset:select` | `display:inline-block; text-align:start` |
| `reset:input-text` | `display:block; text-align:start; cursor:text` |
| `reset:textarea` | `display:block; text-align:start; cursor:text; white-space:pre-wrap` |

Use `reset:input-text` only for text-like input types. Use `reset:button` for a
button element or button-like input type. A generic `reset:input` is not
provided because input types have different native behavior.

These profiles do not reset `outline`, add focus or placeholder selectors, or
set textarea resize and overflow behavior.

### Lists

| Profile | Exact declarations |
| --- | --- |
| `reset:li` | `display:block; text-align:unset` |
| `reset:ol` | `list-style:none` |
| `reset:ul` | `list-style:none` |
| `reset:menu` | `list-style:none` |

Apply the container profile to the list and `reset:li` to each list item:

```html
<ul class="reset:ul">
  <li class="reset:li">First item</li>
  <li class="reset:li">Second item</li>
</ul>
```

## Reset Boundaries

- Reset profiles form one merge family: one equally scoped `reset:*` profile
  replaces another.
- They remain independent from ordinary property utilities.
- They rely on the default preflight for shared zero margin, zero padding,
  zero-width solid border, and `box-sizing:border-box`.
- With `preflight: false`, provide an equivalent baseline if a complete reset
  is required.
- `reset:initial`, `reset:$value`, `reset:input`, and `all:*` are not Standard
  reset profiles.
