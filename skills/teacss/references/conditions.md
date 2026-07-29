# Conditions

Use this reference for TeaCSS selector states, relations, media features,
arbitrary selectors, and condition composition. Responsive width conditions
are summarized here and specified with their exact values in
[Responsive Design](responsive.md).

## Syntax

A condition is a suffix on a complete utility or bare shortcut:

```txt
bg-color:red-500@hover
p:4@md
truncate@focus
bg-color:red-500@group-hover@hover@md
```

The token shape is:

```txt
(property:value | bare-keyword)[!](@condition)*
```

- Put every condition after the utility. Write `p:4@hover`, never
  `hover:p:4`.
- Put declaration importance before the first condition:
  `bg-color:red-500!@hover`.
- Put condition negation immediately after its `@`:
  `bg-color:red-500@!disabled`.
- Separators inside balanced `[…]` and `(...)` regions belong to that region.
  For example, the colon in `@supports(display:grid)` is not TeaCSS property
  syntax.
- Every condition in a chain must match. Condition chains are AND, never OR.

## How Conditions Assemble

TeaCSS resolves each condition to a CSS role, then assembles the selector in a
fixed order:

```txt
<context prefixes><classed subject><subject suffixes><targets><pseudo-element>
```

Parent at-rules wrap that selector.

| Role | TeaCSS forms | CSS position |
| --- | --- | --- |
| context prefix | `@group-hover`, `@peer-checked`, `@in-focus`, `@dark`, `@rtl` | before the classed subject |
| subject suffix | `@hover`, `@data-active`, `@.is-active`, `@#main` | directly after the classed subject |
| target | `@>li`, `@_p`, `@+span`, `@~span` | after the subject; the target receives the declaration |
| pseudo-element | `@::before`, `@::marker` | on the final styled element |
| parent | `@md`, `@print`, `@supports(...)` | at-rule around the complete rule |

Different roles normalize to this order even when authored in another order.
Contributions to the same role, and nested parent wrappers, retain authored
order.

```txt
bg-color:red-500@group-hover@hover@md

selector: .group:hover &:hover
parent:   @media (min-width: 1024px)
```

An unknown or invalid condition leaves the complete token unmatched, so that
token emits no CSS.

## Named Pseudo-classes

### Interaction

| Condition | CSS |
| --- | --- |
| `@hover` | `&:hover` |
| `@focus` | `&:focus` |
| `@focus-visible` | `&:focus-visible` |
| `@focus-within` | `&:focus-within` |
| `@active` | `&:active` |
| `@visited` | `&:visited` |
| `@target` | `&:target` |

### Form state

| Condition | CSS |
| --- | --- |
| `@checked` | `&:checked` |
| `@disabled` | `&:disabled` |
| `@enabled` | `&:enabled` |
| `@required` | `&:required` |
| `@optional` | `&:optional` |
| `@valid` | `&:valid` |
| `@invalid` | `&:invalid` |
| `@user-valid` | `&:user-valid` |
| `@user-invalid` | `&:user-invalid` |
| `@in-range` | `&:in-range` |
| `@out-of-range` | `&:out-of-range` |
| `@read-only` | `&:read-only` |
| `@read-write` | `&:read-write` |
| `@default` | `&:default` |
| `@indeterminate` | `&:indeterminate` |
| `@placeholder-shown` | `&:placeholder-shown` |
| `@autofill` | `&:autofill` |

### Content and structure

| Condition | CSS |
| --- | --- |
| `@empty` | `&:empty` |
| `@root` | `&:root` |
| `@first` | `&:first-child` |
| `@last` | `&:last-child` |
| `@only` | `&:only-child` |
| `@odd` | `&:nth-child(odd)` |
| `@even` | `&:nth-child(even)` |
| `@first-of-type` | `&:first-of-type` |
| `@last-of-type` | `&:last-of-type` |
| `@only-of-type` | `&:only-of-type` |

### Attribute-presence state aliases

| Condition | CSS |
| --- | --- |
| `@open` | `&[open]` |
| `@inert` | `&[inert]` |

### Functional structural states

Put the CSS argument in brackets. `_` decodes to a space.

| Form | Example | CSS |
| --- | --- | --- |
| `@nth-[…]` | `@nth-[2n+1]` | `&:nth-child(2n+1)` |
| `@nth-last-[…]` | `@nth-last-[3]` | `&:nth-last-child(3)` |
| `@nth-of-type-[…]` | `@nth-of-type-[odd]` | `&:nth-of-type(odd)` |
| `@nth-last-of-type-[…]` | `@nth-last-of-type-[2]` | `&:nth-last-of-type(2)` |

The argument must be a valid `An+B` expression, optionally with a valid
`of <selector-list>` clause:

```txt
bg-color:red-500@nth-[2n+1_of_.item:not([hidden])]
```

## ARIA And Data Attributes

The complete named ARIA boolean inventory is `@aria-busy`, `@aria-checked`,
`@aria-disabled`, `@aria-expanded`, `@aria-grabbed`, `@aria-hidden`,
`@aria-pressed`, `@aria-readonly`, `@aria-required`, and `@aria-selected`.

Each compiles to an explicit `"true"` comparison:

```txt
@aria-checked   -> &[aria-checked="true"]
@aria-expanded  -> &[aria-expanded="true"]
```

Use brackets for another ARIA attribute or an explicit value:

```txt
@aria-[current=page]    -> &[aria-current="page"]
@aria-[expanded=false]  -> &[aria-expanded="false"]
@aria-[current]         -> &[aria-current]
```

Any valid `data-*` identifier can be tested for presence. Bracket syntax
supports an explicit key or `key=value`:

```txt
@data-active        -> &[data-active]
@data-[state=open]  -> &[data-state="open"]
@data-[loading]     -> &[data-loading]
```

Attribute keys must be valid CSS identifiers. Values are quoted safely in the
generated selector.

## Group, Peer, And Ancestor Relations

Relation conditions place context before the classed subject.

| Form | Requirement | CSS shape |
| --- | --- | --- |
| `@group-<state>` | an ancestor with class `group` | `.group<state> &` |
| `@group-<state>/<name>` | an ancestor with class `group/<name>` | `.group\/<name><state> &` |
| `@peer-<state>` | a preceding sibling with class `peer` | `.peer<state> ~ &` |
| `@peer-<state>/<name>` | a preceding sibling with class `peer/<name>` | `.peer\/<name><state> ~ &` |
| `@in-<state>` | any matching ancestor; no marker class | `:where(<state>) &` |

`<state>` accepts:

- every named pseudo-class in the pseudo-class tables above;
- `has-[<selector>]`;
- a named or arbitrary `aria-*` condition;
- a presence or arbitrary `data-*` condition.

`open` and `inert` are subject attribute aliases, not relational state names;
forms such as `group-open` are not part of the relation grammar.

```html
<article class="group/card">
  <button class="text-color:blue-700@group-hover/card">
    Hover the card
  </button>
</article>

<label>
  <input class="peer" type="checkbox">
  <span class="text-color:green-700@peer-checked">Selected</span>
</label>
```

Representative mappings:

```txt
@group-hover                 -> .group:hover &
@group-has-[a]               -> .group:has(a) &
@group-aria-checked          -> .group[aria-checked="true"] &
@group-data-active           -> .group[data-active] &
@peer-aria-[expanded=true]   -> .peer[aria-expanded="true"] ~ &
@in-focus                    -> :where(:focus) &
@in-aria-checked             -> :where([aria-checked="true"]) &
```

## Mode And Direction

| Condition | CSS |
| --- | --- |
| `@dark` | `.dark &` by default |
| `@light` | `.light &` by default |
| `@rtl` | `[dir="rtl"] &` |
| `@ltr` | `[dir="ltr"] &` |

`@dark` and `@light` are ancestor-selector modes, not operating-system media
queries. Use `@os-dark` and `@os-light` for the user's color-scheme
preference. Integrations may configure the ancestor selectors used by the two
class-triggered modes.

## Environment And Media Conditions

| Condition | Generated parent |
| --- | --- |
| `@motion-reduce` | `@media (prefers-reduced-motion: reduce)` |
| `@motion-safe` | `@media (prefers-reduced-motion: no-preference)` |
| `@contrast-more` | `@media (prefers-contrast: more)` |
| `@contrast-less` | `@media (prefers-contrast: less)` |
| `@forced-colors` | `@media (forced-colors: active)` |
| `@portrait` | `@media (orientation: portrait)` |
| `@landscape` | `@media (orientation: landscape)` |
| `@print` | `@media print` |
| `@starting` | `@starting-style` |
| `@os-dark` | `@media (prefers-color-scheme: dark)` |
| `@os-light` | `@media (prefers-color-scheme: light)` |
| `@transparency-safe` | `@media (prefers-reduced-transparency: no-preference)` |
| `@transparency-reduce` | `@media (prefers-reduced-transparency: reduce)` |
| `@pointer-coarse` | `@media (pointer: coarse)` |
| `@pointer-fine` | `@media (pointer: fine)` |
| `@pointer-none` | `@media (pointer: none)` |
| `@any-pointer-coarse` | `@media (any-pointer: coarse)` |
| `@any-pointer-fine` | `@media (any-pointer: fine)` |
| `@any-pointer-none` | `@media (any-pointer: none)` |
| `@touch` | `@media (hover: none) and (pointer: coarse)` |
| `@stylus` | `@media (hover: none) and (pointer: fine)` |
| `@inverted-colors` | `@media (inverted-colors: inverted)` |
| `@noscript` | `@media (scripting: none)` |

Environment conditions can be combined with selector and responsive
conditions:

```txt
outline-width:2@focus-visible@contrast-more
transition:none@motion-reduce
bg-color:white@os-light@print
```

## Viewport And Container Conditions

Viewport width conditions are `@xs`, `@sm`, `@md`, `@lg`, `@xl`,
`@max-xs`, `@max-sm`, `@max-md`, `@max-lg`, `@max-xl`, `@min-[…]`, and
`@max-[…]`.

Container width conditions are `@container-sm`, `@container-md`,
`@container-lg`, `@container-xl`, `@container-2xl`,
`@container-max-sm`, `@container-max-md`, `@container-max-lg`,
`@container-max-xl`, `@container-max-2xl`, `@container-min-[…]`, and
`@container-max-[…]`. Append a name after `/`, as in
`@container-sm/sidebar`.

Bare breakpoint names target the viewport. Only `@container-*` targets a query
container. See [Responsive Design](responsive.md) for exact values, inclusive
range behavior, container setup, and examples.

## Subject, Target, And Pseudo-element Selectors

### Class or ID on the subject

```txt
@.is-active  -> &.is-active
@#main       -> &#main
```

### Related targets

| Condition | CSS | Styled element |
| --- | --- | --- |
| `@>li` | `& > li` | each direct `li` child |
| `@_p` | `& p` | each descendant `p` |
| `@+span` | `& + span` | the next sibling `span` |
| `@~span` | `& ~ span` | subsequent sibling `span` elements |
| `@>*` | `& > *` | every direct child |
| `@_*` | `& *` | every descendant |

When a state belongs to the target, keep it in the target segment:

```txt
text-color:red-500@>li:hover  -> & > li:hover
text-color:red-500@>li@hover  -> &:hover > li
```

The second form applies `:hover` to the classed subject, not to each `li`.

### Pseudo-elements

Use `@::<pseudo-element>` on the final styled element. Common forms are
`@::before`, `@::after`, `@::marker`, `@::placeholder`, `@::selection`, and
`@::backdrop`.

Normally a complete token may contain one top-level pseudo-element. Valid CSS
chains supported as one structural unit, such as `@::part(tab)::before` and
`@::slotted(*)::before`, remain available.

## Arbitrary Selectors

Use `@[<selector>]` for a valid selector fragment relative to the classed
subject:

```txt
@[>li.active]                                  -> &>li.active
@[:where(:first-child)]                        -> &:where(:first-child)
@[.parent_&]                                   -> .parent &
@[.a_>_&]                                      -> .a > &
@[[data-part=trigger][data-state=active]_~_&]  -> [data-part=trigger][data-state=active] ~ &
```

- `_` decodes to a space; escape it as `\_` when a literal underscore is
  required.
- `&` is implicit at the front when omitted.
- Write one explicit `&` when the classed subject belongs elsewhere.
- A top-level selector list is rejected; use one selector per condition.
- The selector must be balanced and valid. Invalid selectors emit no CSS.

## Arbitrary At-rules

Only these functional at-rule condition names are provided:

```txt
@media(min-width:600px)     -> @media (min-width:600px)
@supports(display:grid)     -> @supports (display:grid)
@container(min-width:30rem) -> @container (min-width:30rem)
```

The non-empty, balanced query is passed through as the at-rule prelude.

## Negation

Negation is available only when the result can be represented predictably as a
subject `:not(...)` or a negated query wrapper.

```txt
@!disabled                  -> &:not(:disabled)
@!open                      -> &:not([open])
@!.is-active                -> &:not(.is-active)
@!forced-colors             -> @media not (forced-colors: active)
@!print                     -> @media not print
@!md                        -> @media not (min-width: 1024px)
@!supports(display:grid)    -> @supports not (display:grid)
```

Do not negate context prefixes (`group-*`, `peer-*`, `in-*`, `dark`, `light`,
`rtl`, `ltr`), targets, pseudo-elements, or `@starting`. Those forms are left
unmatched rather than silently changing meaning.

## Composition Checklist

- Use one utility body followed by zero or more condition suffixes.
- Treat all suffixes as AND.
- Put target-owned state in the target segment.
- Distinguish `.dark`/`.light` modes from `os-dark`/`os-light` media.
- Distinguish bare viewport breakpoints from `container-*` conditions.
- Use `!` before conditions for declaration importance and after `@` for
  condition negation.
- Expect an invalid or unknown condition to produce no CSS for that token.
