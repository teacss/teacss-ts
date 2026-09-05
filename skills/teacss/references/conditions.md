# Conditions

Append each condition to a complete utility or bare token:

```txt
bg-color:red-500@hover
p:4@md
popup-surface@focus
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
  `@hover` is bare CSS `:hover`, never media-wrapped (unlike Tailwind).
  Touch latches it after a tap; gate where it matters: `p:2@hover@hover-hover`.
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
- `has-[…]` takes a relative selector list (`has-[img]`, `has-[>img]`,
  `has-[img,>a]`); `_` decodes to a space. An invalid selector body leaves the
  complete token unmatched.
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

`@dark` and `@light` use ancestor selectors. Standard defaults them to `.dark`
and `.light`; only programmatic `presetStandard({ modeSelectors })`
integrations can replace those selectors. They are not OS media queries; use
`@os-dark` and `@os-light` for color-scheme preference. `@rtl` and `@ltr`
match ancestors with the corresponding `dir` attribute.

Closed environment/media names:

```txt
@motion-reduce @motion-safe
@contrast-more @contrast-less @forced-colors
@portrait @landscape @print @starting
@os-dark @os-light
@transparency-safe @transparency-reduce
@hover-hover @hover-none @any-hover-hover @any-hover-none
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

Put the default layout on the bare utility, then add suffix overrides:

```txt
flex-direction:column flex-direction:row@md
```

Named viewport widths:

| Minimum | Maximum | Width |
| --- | --- | ---: |
| `@xs` | `@max-xs` | `520px` |
| `@sm` | `@max-sm` | `768px` |
| `@md` | `@max-md` | `1024px` |
| `@lg` | `@max-lg` | `1280px` |
| `@xl` | `@max-xl` | `1440px` |

Minimums match that width and wider; maximums are inclusive.
Stack them for a closed range:

```txt
d:none d:flex@md@max-lg
@min-[600px] @max-[80rem]
```

Arbitrary viewport widths accept CSS lengths or unitless zero, not percentages.
Width ordering compares logical viewport and root-font units within each unit.

Named container widths:

| Minimum | Maximum | Width |
| --- | --- | ---: |
| `@container-sm` | `@container-max-sm` | `24rem` |
| `@container-md` | `@container-max-md` | `28rem` |
| `@container-lg` | `@container-max-lg` | `32rem` |
| `@container-xl` | `@container-max-xl` | `36rem` |
| `@container-2xl` | `@container-max-2xl` | `42rem` |

Establish the container before querying it:

```html
<section class="container-type:inline-size">
  <div class="grid-columns:1 grid-columns:2@container-sm">...</div>
</section>
```

For a named container:

```html
<aside class="container-name:sidebar container-type:inline-size">
  <nav class="grid-columns:2@container-sm/sidebar">...</nav>
</aside>
```

Arbitrary forms are `@container-min-[475px]`,
`@container-max-[60rem]`, and `@container-min-[475px]/sidebar`. Container
breakpoints are unrelated to Standard size values `1c…9c`. The named widths
above are defaults; only programmatic `presetStandard({ containers })`
integrations can override a size or add a name (merged over the defaults),
e.g. `{ containers: { sm: "30rem", card: "20rem" } }` enables
`@container-card`.

## Subject, Target, and Pseudo-elements

Subject class/ID: `@.is-active` / `@#main`.

Target forms:

| Form | Target |
| --- | --- |
| `@>li` / `@>*` | direct child |
| `@_p` / `@_*` | descendant |
| `@+span` | next sibling |
| `@~span` | subsequent siblings |

Identifiers allow non-ASCII, including NBSP. Invalid: `@>-`, `@_-5`, `@+.-`,
`@~a.-`, `@_5`. Valid: `@>-webkit-any`, `@>--custom`, `@>_private`, `@>a.-b`.
Attributes reject empty or CSS-whitespace/comment-only contents
(`@.active[]`, `@_[]`, `@>li[/**/]`); `[title=""]` is valid.
Quoted strings allow escaped newlines. Outside strings/comments,
backslash-LF/CR/form-feed is invalid.

Keep target-owned state inside the target segment:

```txt
text-color:red-500@>li:hover  # hovered li
text-color:red-500@>li@hover  # hovered classed subject
```

Use `@::<name>` on the final styled element, for example `@::before`,
`@::after`, `@::marker`, `@::placeholder`, `@::selection`, or `@::backdrop`.
Chains such as `@::part(tab):hover::before` retain the part's state.

## Arbitrary Selectors and At-rules

Use one balanced selector relative to the classed subject:

```txt
@[>li.active]
@[:where(:first-child)]
@[.parent_&]
@[[data-state=active]_~_&]
@[li&]
```

`_` decodes to a space. `&` is implicit at the front when omitted; otherwise
write exactly one explicit `&`. Top-level selector lists are rejected.

`&` stands for one simple selector, so a type selector or `*` cannot follow it.
Put the element before the `&`: write `@[li&]`, `@[li.active&]`, and
`@[input&[type=text]]`. `@[li]`, `@[&li]`, and `@[li.active]` leave the token
unmatched. A class, ID, attribute, pseudo-class, or combinator may still follow
it — `@[&.active]`, `@[&>div]`.

Prefer a utility where one exists: `space-a:-3` beats
`m-e:-3@[&>*:not(:last-child)]`, at zero specificity. Positive gaps want `gap:3`.

Only these functional at-rule names are available:

```txt
@media(min-width:600px)
@supports(display:grid)
@container(min-width:30rem)
@media((min-width:600px)_and_(max-width:800px))
```

In queries, a top-level `_` decodes to a space (`\_` stays an underscore; `_`
inside nested parentheses stays literal), matching bracket values.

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
