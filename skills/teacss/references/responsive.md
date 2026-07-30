# Responsive Design

Responsive behavior uses the same suffix condition axis as every other state.
Put the mobile-first/default utility first, then override it:

```txt
flex-direction:column flex-direction:row@md
```

## Viewport Widths

| Minimum | Maximum | Width |
| --- | --- | ---: |
| `@xs` | `@max-xs` | `520px` |
| `@sm` | `@max-sm` | `768px` |
| `@md` | `@max-md` | `1024px` |
| `@lg` | `@max-lg` | `1280px` |
| `@xl` | `@max-xl` | `1640px` |

Named minimum conditions mean that width and wider; `@sm` does not mean
“small screens.” Maximum queries are inclusive.

Stack a minimum and maximum for a closed range:

```txt
d:none d:flex@md@max-lg
```

This includes both `1024px` and `1280px`. Adjacent `@max-sm` and `@sm` rules
overlap at exactly `768px`.

Use a one-off valid CSS length in brackets:

```txt
@min-[600px]
@max-[80rem]
```

Unitless zero is accepted. Percentages and invalid dimensions are rejected.

## Container Widths

| Minimum | Maximum | Width |
| --- | --- | ---: |
| `@container-sm` | `@container-max-sm` | `24rem` |
| `@container-md` | `@container-max-md` | `28rem` |
| `@container-lg` | `@container-max-lg` | `32rem` |
| `@container-xl` | `@container-max-xl` | `36rem` |
| `@container-2xl` | `@container-max-2xl` | `42rem` |

Establish a query container on an ancestor:

```html
<section class="container-type:inline-size">
  <div class="flex-direction:column flex-direction:row@container-sm">
    ...
  </div>
</section>
```

`@sm` queries the viewport; `@container-sm` queries the nearest eligible
container. The container scale above is unrelated to Standard size values
`1c…9c`.

Name a container when needed:

```html
<aside class="container-name:sidebar container-type:inline-size">
  <nav class="grid-columns:2@container-sm/sidebar">...</nav>
</aside>
```

The name after `/` must be a valid CSS identifier matching
`container-name:<name>`.

Arbitrary container widths use:

```txt
@container-min-[475px]
@container-max-[60rem]
@container-min-[475px]/sidebar
```

They accept the same lengths as arbitrary viewport widths.

## Composition

Responsive conditions compose with selectors, environment conditions, and
importance:

```txt
bg-color:blue-600@hover@md
outline-width:2@focus-visible@contrast-more@md
d:none!@max-sm
flex-direction:row@container-sm@motion-safe
```

Every suffix must match. Invalid conditions emit no CSS for that token.

## Checklist

- Put the smallest/default layout on the bare utility.
- Read named minimum breakpoints as “this width and up.”
- Remember that maximum boundaries are inclusive.
- Use `@container-*` for component-width behavior.
- Set `container-type:inline-size` or `container-type:size` first.
- Set `container-name:<name>` before using `/name`.
- Do not substitute `1c…9c` size values for container conditions.

Read [conditions](conditions.md) for selector ordering, media features, and
negation.
