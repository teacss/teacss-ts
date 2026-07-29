# Responsive Design

TeaCSS responsive syntax uses the same suffix condition axis as every other
state. A bare utility is the mobile-first default; a named breakpoint applies
from that width upward.

```txt
w:16 h:16 w:32@md h:32@md
flex-direction:column flex-direction:row@md
```

## Viewport Breakpoints

The Standard preset provides this exact viewport map:

| Condition | Width | Generated query |
| --- | ---: | --- |
| `@xs` | `520px` | `@media (min-width: 520px)` |
| `@sm` | `768px` | `@media (min-width: 768px)` |
| `@md` | `1024px` | `@media (min-width: 1024px)` |
| `@lg` | `1280px` | `@media (min-width: 1280px)` |
| `@xl` | `1640px` | `@media (min-width: 1640px)` |

`@sm` does not mean “small screens.” It means `768px` and wider. Put the
small-screen declaration on the bare utility and override it upward:

```txt
text-align:center text-align:left@sm
d:flex flex-direction:column flex-direction:row@md
```

## Maximum Width And Ranges

Prefix a named viewport breakpoint with `max-` for an inclusive upper bound:

| Condition | Generated query |
| --- | --- |
| `@max-xs` | `@media (max-width: 520px)` |
| `@max-sm` | `@media (max-width: 768px)` |
| `@max-md` | `@media (max-width: 1024px)` |
| `@max-lg` | `@media (max-width: 1280px)` |
| `@max-xl` | `@media (max-width: 1640px)` |

Stack minimum and maximum conditions to create a closed range:

```txt
d:none d:flex@md@max-lg
```

This range matches from `1024px` through `1280px`, including the exact `lg`
boundary. Multiple conditions are AND, so both media queries must match.

Because min and max queries are inclusive, adjacent rules such as `@max-sm`
and `@sm` overlap at exactly `768px`. Order or choose a different bound when
that one-pixel boundary must not overlap.

## Arbitrary Viewport Widths

Use a one-off CSS length in brackets:

```txt
bg-color:slate-200 bg-color:sky-500@min-[600px]
d:none d:block@max-[80rem]
```

| Form | Generated query |
| --- | --- |
| `@min-[600px]` | `@media (min-width: 600px)` |
| `@max-[80rem]` | `@media (max-width: 80rem)` |

The value must be a valid CSS length or a typed CSS expression that resolves
as a length. Unitless zero is accepted. Percentages and invalid dimensions are
rejected.

Use arbitrary widths for one-off application needs instead of inventing new
named breakpoint suffixes.

## Container Query Sizes

Container conditions use a separate built-in query scale:

| Minimum condition | Maximum condition | Size |
| --- | --- | ---: |
| `@container-sm` | `@container-max-sm` | `24rem` |
| `@container-md` | `@container-max-md` | `28rem` |
| `@container-lg` | `@container-max-lg` | `32rem` |
| `@container-xl` | `@container-max-xl` | `36rem` |
| `@container-2xl` | `@container-max-2xl` | `42rem` |

For example:

```txt
flex-direction:row@container-sm
```

generates a nearest-container query equivalent to:

```css
@container (min-width: 24rem) {
  /* generated utility */
}
```

The `sm` through `2xl` container-condition values are not the Standard sizing
scale named `1c` through `9c`. A token such as `w:3c` selects a size value; it
does not define or query a container breakpoint.

## Establish A Query Container

A container condition only works beneath a query container. Establish one on
an ancestor with `container-type:inline-size`:

```html
<section class="container-type:inline-size">
  <div class="d:flex flex-direction:column flex-direction:row@container-sm">
    ...
  </div>
</section>
```

The condition responds to that ancestor's inline size, not to the browser
viewport. `@sm` and `@container-sm` are therefore different:

```txt
@sm            -> viewport min-width: 768px
@container-sm  -> nearest query-container min-width: 24rem
```

## Named Containers

Append `/name` to query one named container:

```html
<aside class="container-name:sidebar container-type:inline-size">
  <nav class="d:grid grid-columns:2@container-sm/sidebar">
    ...
  </nav>
</aside>
```

| Form | Generated query |
| --- | --- |
| `@container-sm/sidebar` | `@container sidebar (min-width: 24rem)` |
| `@container-max-lg/card` | `@container card (max-width: 32rem)` |

The name after `/` must be a valid CSS identifier and must match a
`container-name:` value on a query-container ancestor.

## Arbitrary Container Widths

Container minimum and maximum forms also accept one-off CSS lengths:

```txt
@container-min-[475px]
@container-max-[60rem]
@container-min-[475px]/sidebar
```

They generate:

```txt
@container (min-width: 475px)
@container (max-width: 60rem)
@container sidebar (min-width: 475px)
```

The same length rules as arbitrary viewport breakpoints apply: valid CSS
lengths and unitless zero are accepted; percentages and invalid dimensions are
rejected.

## Combining Responsive Conditions

Responsive conditions compose with selector, environment, and importance
syntax:

```txt
bg-color:blue-600@hover@md
outline-width:2@focus-visible@contrast-more@md
d:none!@max-sm
flex-direction:row@container-sm@motion-safe
```

Every suffix must match. Selector pieces are assembled onto the selector, and
query conditions wrap the complete generated rule. See
[Conditions](conditions.md) for the complete condition inventory and assembly
rules.

## Common Patterns

### Mobile-first component

```html
<article class="d:flex flex-direction:column flex-direction:row@md gap:4x">
  <div class="w:full w:[14rem]@md">...</div>
  <div class="flex:1">...</div>
</article>
```

### Viewport band

```html
<p class="d:none d:block@md@max-lg">
  Visible from md through the lg boundary
</p>
```

### Component-owned responsiveness

```html
<section class="container-type:inline-size">
  <div class="grid-columns:1 grid-columns:2@container-md gap:3x">
    ...
  </div>
</section>
```

## Guardrails

- Start with the bare utility for the smallest/default layout.
- Read named viewport breakpoints as “this width and up.”
- Remember that every `max-*` boundary is inclusive.
- Use `@container-*`, never bare `@sm`, for component-width behavior.
- Establish `container-type:inline-size` or `container-type:size` before using
  size container conditions.
- Add `container-name:<name>` before using a `/name` condition.
- Do not substitute the `1c…9c` sizing values for the container-condition
  scale.
- Invalid responsive conditions emit no CSS for that token.
