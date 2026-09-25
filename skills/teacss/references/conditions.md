# Conditions

Append each condition to a complete utility or registered shortcut:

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
| context | `@group-hover`, `@peer-checked`, `@in-focus`, `@rtl` |
| subject | `@hover`, `@data-active`, `@.is-active`, `@#main`, `@lang-en` |
| target | `@>li`, `@_p`, `@+span`, `@~span` |
| pseudo-element | `@::before`, `@::marker` |
| parent | `@md`, `@print`, `@supports(display:grid)`, `@dark`, `@light` |

Different roles normalize to this order; items within the same role keep
authored order.

## Named Subject States

Closed names (CSS pseudo-classes unless noted):

- Interaction: `@hover`, `@focus`, `@focus-visible`, `@focus-within`,
  `@active`, `@visited`, `@target`.
  `@hover` emits `:hover` without a media guard. To gate sticky touch hover:
  `p:2@hover@hover-hover`.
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

They map to the four CSS `:nth-*` forms; `_` decodes to a space.

## ARIA and Data

Named ARIA conditions compare with `"true"`:

```txt
@aria-busy @aria-checked @aria-disabled @aria-expanded @aria-grabbed
@aria-hidden @aria-pressed @aria-readonly @aria-required @aria-selected
```

Other keys, values, or presence:

```txt
@aria-[current=page]
@aria-[expanded=false]
@data-active
@data-[state=open]
```

Keys require CSS identifiers; values are safely quoted.

## Group, Peer, and Ancestor Relations

```txt
@group-<state>
@group-<state>/<name>
@peer-<state>
@peer-<state>/<name>
@in-<state>
```

- `@group-*` requires an ancestor with `data-group`; `/card` requires name `card`.
- `@peer-*` requires a preceding sibling with `data-peer`; `/field` requires `field`.
- Presence enables unnamed conditions. ASCII-whitespace-separated names such as
  `data-group="card panel"` also enable both named relations. Empty values enable
  only unnamed conditions. Names preserve case, punctuation, and Unicode.
  All qualifying markers participate; there is no nearest-marker ownership.
- `in` matches any ancestor and needs no marker.
- `<state>` may be a named pseudo-class, `has-[selector]`, or a named/arbitrary
  ARIA or data condition.
- `has-[…]` takes a relative selector list (`has-[img,>a]`); `_` decodes to a space.
  Invalid selectors leave the token unmatched.
- `open` and `inert` are subject attribute aliases, not relation states.
- Markers are DOM attributes, not generated utility classes.

Examples:

```html
<article data-group="card">
  <a class="text-color:blue-700@group-hover/card">...</a>
</article>

<input data-peer type="checkbox">
<span class="text-color:green-700@peer-checked">...</span>

<button class="outline-width:2@in-focus">...</button>
```

## Modes, Direction, and Environment

Region modes and direction:

```txt
@dark @light @rtl @ltr
```

`@dark` and `@light` inspect the final styled element's region, including markers.
`text-color:red@>p@dark` uses the child's region; pseudo-elements use their host.
The modes cannot both match. With no explicit mode, neither matches.
`@os-dark` / `@os-light` remain independent operating-system media queries.
`@rtl` / `@ltr` match ancestors with the corresponding `dir` attribute.

[Theme regions](setup.md#theme-and-mode-regions) apply to modes: each marker
uses its own theme/mode values, then `<html>` for omissions.

`presetStandard({ modeSelectors: { dark: ".night", light: ".day" } })` adds aliases.
`data-mode` wins; absent it, both aliases matching selects neutral mode.
There are no default `.dark` / `.light` aliases. Every alias match starts a
region; `.night *` marks every descendant.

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

Compose with subject and responsive conditions:

```txt
outline-width:2@focus-visible@contrast-more
transition:none@motion-reduce
```

## Root Language

```html
<html lang="zh-HK">
  <body><p lang="en" class="p:4 p:10@lang-zh-HK">...</p></body>
</html>
```

`@lang-<tag>` compares the complete root `html:root[lang]` value, ignoring ASCII
case without trimming. Above, `@lang-zh-HK` matches; `@lang-zh` and `@lang-en` do
not. Local `lang`, theme, and mode markers cannot override this source.
Root and descendant utilities, targets, and pseudo-elements all share it.

The lowercase `lang-` prefix accepts 1–8 ASCII letters, then zero or more
hyphen-separated 1–8 letter/digit segments: `en`, `zh-Hant-HK`, `es-419`.
Unknown tags may match; this is lexical validation, not BCP 47 certification.
Empty tags, `_`, whitespace, wildcards, punctuation, and escapes are unmatched.
`@lang-zh-HK` therefore does not match `lang=" zh-HK "` or `lang="zh_HK"`.

`@!lang-en` includes missing/empty root language. Chains remain AND:
`@lang-en@lang-zh-HK` never matches. Guards have `0,1,0` specificity before
existing wrappers; `space-*` / `divide-*` stay zero. Repetition uses normal suffix
behavior. Compose with states, relations, queries, modes, targets, shortcuts, and `@apply`.

`cn` merges matching raw suffixes; `@lang-zh-HK` and `@lang-zh-hk` stay separate.
Keep tag spelling consistent.
`lang-` is reserved; rename custom breakpoints using that prefix.

Root `lang` updates need no regeneration or preflight. Scan/safelist complete
tokens; write `@` unescaped. Each HTML iframe uses its own root; Shadow DOM/XML
propagation is unsupported. Applications own translation, `dir`, and SSR language.

## Responsive Conditions

Start with an unconditional default:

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

Minimums and maximums are inclusive; stack for a closed range:

```txt
d:none d:flex@md@max-lg
@min-[600px] @max-[80rem]
```

Arbitrary widths accept CSS lengths or unitless zero, not percentages.
Logical viewport/root-font widths sort within each unit.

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

Arbitrary: `@container-min-[475px]`, `@container-max-[60rem]`,
`@container-min-[475px]/sidebar`. These widths are unrelated to size values
`1c…9c`. Only programmatic `presetStandard({ containers })` can merge overrides
with defaults: `{ containers: { sm: "30rem", card: "20rem" } }` enables `@container-card`.

## Subject, Target, and Pseudo-elements

Subject class/ID: `@.is-active` / `@#main`.

Target forms:

| Form | Target |
| --- | --- |
| `@>li` / `@>*` | direct child |
| `@_p` / `@_*` | descendant |
| `@+span` | next sibling |
| `@~span` | subsequent siblings |

Keep target state inside its segment:

```txt
text-color:red-500@>li:hover  # hovered li
text-color:red-500@>li@hover  # hovered classed subject
```

`@::<name>` needs a CSS identifier; escapes keep identity.
`@::part(tab):hover::before` accepts Unicode arguments, but no separating whitespace.

## Arbitrary Selectors and At-rules

Use one balanced selector relative to the classed subject:

```txt
@[>li.active]
@[:where(:first-child)]
@[.parent_&]
@[[data-state=active]_~_&]
@[li&]
```

`_` decodes to a space. Omit `&` for an implicit leading subject, or write it
exactly once. Top-level selector lists are rejected.

`&` is a simple selector; types and `*` go before it: `@[li&]`, `@[li.active&]`,
`@[input&[type=text]]`. `@[li]`, `@[&li]`, and `@[li.active]` are unmatched.
Classes, IDs, attributes, pseudo-classes, and combinators may follow: `@[&.active]`, `@[&>div]`.

Prefer `space-a:-3` over `m-e:-3@[&>*:not(:last-child)]` (zero specificity).
Use `gap:3` for positive gaps.

Only these functional at-rule names are available:

```txt
@media(min-width:600px)
@supports(display:grid)
@container(min-width:30rem)
@media((min-width:600px)_and_(max-width:800px))
```

Query-level `_` becomes a space; `\_` and nested-parenthesis `_` stay literal.

## Negation

Negate only a representable subject or query:

```txt
@!disabled
@!lang-en
@!open
@!.is-active
@!forced-colors
@!print
@!md
@!supports(display:grid)
```

Do not negate group/peer/in contexts, mode/direction contexts, targets,
pseudo-elements, or `@starting`; unsupported negations remain unmatched.
