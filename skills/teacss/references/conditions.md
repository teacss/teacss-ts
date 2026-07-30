# Conditions

Append each condition to a complete utility or bare token:

```txt
bg-color:red-500@hover
p:4@md
truncate@focus
bg-color:red-500@group-hover@hover@md
```

- Every suffix must match; chains are AND, never OR.
- Put declaration importance before conditions: `p:4!@hover`.
- Put condition negation after its `@`: `p:4@!disabled`.
- Unknown or invalid conditions leave the complete token unmatched.

## Assembly

TeaCSS normalizes conditions into:

```txt
<context><classed subject><subject state><target><pseudo-element>
```

Parent queries wrap the complete rule.

| Role | Representative forms |
| --- | --- |
| context | `@group-hover`, `@peer-checked`, `@in-focus`, `@dark`, `@rtl` |
| subject | `@hover`, `@data-active`, `@.is-active`, `@#main` |
| target | `@>li`, `@_p`, `@+span`, `@~span` |
| pseudo-element | `@::before`, `@::marker` |
| parent | `@md`, `@print`, `@supports(display:grid)` |

Different roles normalize to this order; items within the same role keep
authored order.

## Named Subject States

Use the closed names below. Most map to the same-named CSS pseudo-class; the
short structural aliases map as noted.

- Interaction: `@hover`, `@focus`, `@focus-visible`, `@focus-within`,
  `@active`, `@visited`, `@target`.
- Forms: `@checked`, `@disabled`, `@enabled`, `@required`, `@optional`,
  `@valid`, `@invalid`, `@user-valid`, `@user-invalid`, `@in-range`,
  `@out-of-range`, `@read-only`, `@read-write`, `@default`,
  `@indeterminate`, `@placeholder-shown`, `@autofill`.
- Structure: `@empty`, `@root`, `@first`, `@last`, `@only`, `@odd`, `@even`,
  `@first-of-type`, `@last-of-type`, `@only-of-type`.
- Attribute aliases: `@open` → `[open]`, `@inert` → `[inert]`.

Functional structure uses a valid `An+B` argument in brackets:

```txt
@nth-[…] @nth-last-[…] @nth-of-type-[…] @nth-last-of-type-[…]
@nth-[2n+1]
@nth-last-[3]
@nth-of-type-[odd]
@nth-last-of-type-[2]
@nth-[2n+1_of_.item:not([hidden])]
```

These correspond to `:nth-child`, `:nth-last-child`, `:nth-of-type`, and
`:nth-last-of-type`. `_` decodes to a space.

## ARIA and Data

Named ARIA booleans compare against `"true"`:

```txt
@aria-busy @aria-checked @aria-disabled @aria-expanded @aria-grabbed
@aria-hidden @aria-pressed @aria-readonly @aria-required @aria-selected
```

Use brackets for another key, explicit value, or presence check:

```txt
@aria-[current=page]
@aria-[expanded=false]
@data-active
@data-[state=open]
```

Keys must be valid CSS identifiers. Generated attribute values are quoted
safely.

## Group, Peer, and Ancestor Relations

```txt
@group-<state>
@group-<state>/<name>
@peer-<state>
@peer-<state>/<name>
@in-<state>
```

- `@group-*` requires ancestor marker class `group`; a named relation such as
  `@group-hover/card` requires `group/card`.
- `@peer-*` requires preceding-sibling marker class `peer`; a named relation
  such as `@peer-checked/field` requires `peer/field`.
- `in` matches any ancestor and needs no marker.
- `<state>` may be a named pseudo-class, `has-[selector]`, or a named/arbitrary
  ARIA or data condition.
- `open` and `inert` are subject attribute aliases, not relation states.
- Marker classes identify selector relationships and emit no CSS themselves.

Examples:

```html
<article class="group/card">
  <a class="text-color:blue-700@group-hover/card">...</a>
</article>

<input class="peer" type="checkbox">
<span class="text-color:green-700@peer-checked">...</span>

<button class="outline-width:2@in-focus">...</button>
```

## Modes, Direction, and Environment

Class-triggered modes and direction:

```txt
@dark @light @rtl @ltr
```

`@dark` and `@light` use configured ancestor selectors. They are not OS media
queries; use `@os-dark` and `@os-light` for color-scheme preference. `@rtl` and
`@ltr` match ancestors with the corresponding `dir` attribute.

Closed environment/media names:

```txt
@motion-reduce @motion-safe
@contrast-more @contrast-less @forced-colors
@portrait @landscape @print @starting
@os-dark @os-light
@transparency-safe @transparency-reduce
@pointer-coarse @pointer-fine @pointer-none
@any-pointer-coarse @any-pointer-fine @any-pointer-none
@touch @stylus @inverted-colors @noscript
```

They may compose with subject and responsive conditions:

```txt
outline-width:2@focus-visible@contrast-more
transition:none@motion-reduce
```

## Responsive Conditions

Viewport names:

```txt
@xs @sm @md @lg @xl
@max-xs @max-sm @max-md @max-lg @max-xl
@min-[600px] @max-[80rem]
```

Container names:

```txt
@container-sm @container-md @container-lg @container-xl @container-2xl
@container-max-sm @container-max-md @container-max-lg
@container-max-xl @container-max-2xl
@container-min-[475px] @container-max-[60rem]
@container-sm/sidebar
```

Bare breakpoint names target the viewport. `@container-*` targets a query
container. Read [responsive design](responsive.md) for exact widths and setup.

## Subject, Target, and Pseudo-elements

Add a class or ID to the subject with `@.is-active` or `@#main`.

Target forms:

| Form | Target |
| --- | --- |
| `@>li` / `@>*` | direct child |
| `@_p` / `@_*` | descendant |
| `@+span` | next sibling |
| `@~span` | subsequent siblings |

Keep target-owned state inside the target segment:

```txt
text-color:red-500@>li:hover  # hovered li
text-color:red-500@>li@hover  # hovered classed subject
```

Use `@::<name>` on the final styled element, for example `@::before`,
`@::after`, `@::marker`, `@::placeholder`, `@::selection`, or `@::backdrop`.
Supported structural chains such as `@::part(tab)::before` stay one condition.

## Arbitrary Selectors and At-rules

Use one balanced selector relative to the classed subject:

```txt
@[>li.active]
@[:where(:first-child)]
@[.parent_&]
@[[data-state=active]_~_&]
```

`_` decodes to a space. `&` is implicit at the front when omitted; otherwise
write exactly one explicit `&`. Top-level selector lists are rejected.

Only these functional at-rule names are available:

```txt
@media(min-width:600px)
@supports(display:grid)
@container(min-width:30rem)
```

## Negation

Negate only a representable subject or query:

```txt
@!disabled
@!open
@!.is-active
@!forced-colors
@!print
@!md
@!supports(display:grid)
```

Do not negate group/peer/in contexts, mode/direction contexts, targets,
pseudo-elements, or `@starting`; unsupported negations remain unmatched.
