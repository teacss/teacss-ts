# Conditions

Append conditions to a complete utility or registered shortcut:

```txt
bg-color:red-500@hover
p:4@md
popup-surface@focus
bg-color:red-500@group-hover@hover@md
```

- Chains mean AND: every suffix must match.
- Declaration importance precedes conditions: `p:4!@hover`.
- Condition negation follows `@`: `p:4@!disabled`.
- An unknown or invalid condition leaves the whole token unmatched.

## Assembly

Selectors assemble in this order:

```txt
<context><classed subject><subject state><target><pseudo-element>
```

Parent queries wrap the rule. Different roles normalize to this order;
conditions within one role keep authored order.

| Role | Representative forms |
| --- | --- |
| context | `@group-hover`, `@peer-checked`, `@in-focus`, `@rtl` |
| subject | `@hover`, `@data-active`, `@.is-active`, `@#main`, `@lang-en` |
| target | `@>li`, `@_p`, `@+span`, `@~span` |
| pseudo-element | `@::before`, `@::marker` |
| parent | `@md`, `@print`, `@supports(display:grid)`, `@dark`, `@light` |

## Named Subject States

Supported names (CSS pseudo-classes unless noted):

- Interaction: `@hover`, `@focus`, `@focus-visible`, `@focus-within`,
  `@active`, `@visited`, `@target`.
- Forms: `@checked`, `@disabled`, `@enabled`, `@required`, `@optional`,
  `@valid`, `@invalid`, `@user-valid`, `@user-invalid`, `@in-range`,
  `@out-of-range`, `@read-only`, `@read-write`, `@default`,
  `@indeterminate`, `@placeholder-shown`, `@autofill`.
- Structure: `@empty`, `@root`, `@first`, `@last`, `@only`, `@odd`, `@even`,
  `@first-of-type`, `@last-of-type`, `@only-of-type`.
- Attribute aliases: `@open` → `[open]`, `@inert` → `[inert]`.

`@hover` has no media guard. Use `p:2@hover@hover-hover` to require hover-capable
input.

Functional forms take a valid CSS `An+B` expression; `_` decodes to a space:

```txt
@nth-[2n+1]
@nth-last-[3]
@nth-of-type-[odd]
@nth-last-of-type-[2]
@nth-[2n+1_of_.item:not([hidden])]
```

These map to the corresponding CSS `:nth-*` pseudo-classes.

## ARIA and Data

Named ARIA conditions compare with `"true"`:

```txt
@aria-busy @aria-checked @aria-disabled @aria-expanded @aria-grabbed
@aria-hidden @aria-pressed @aria-readonly @aria-required @aria-selected
```

For other ARIA keys/values or data attributes:

```txt
@aria-[current=page]
@aria-[expanded=false]
@data-active
@data-[state=open]
```

Keys must be CSS identifiers; attribute values are safely quoted.

## Group, Peer, and Ancestor Relations

| Condition | State source |
| --- | --- |
| `@group-<state>` | any ancestor with `data-css-group` |
| `@peer-<state>` | any preceding sibling with `data-css-peer` |
| `@in-<state>` | any ancestor, without a marker |

Add `/name` to group or peer conditions to require that marker name. A marker's
ASCII-whitespace-separated values enable each named relation **and** unnamed
conditions. Empty markers enable only unnamed conditions. Names preserve case,
punctuation, and Unicode; all matching markers participate.

```html
<article data-css-group="card">
  <a class="text-color:blue-700@group-hover/card">...</a>
</article>

<input data-css-peer type="checkbox">
<span class="text-color:green-700@peer-checked">...</span>

<button class="outline-width:2@in-focus">...</button>
```

`<state>` accepts named pseudo-classes, ARIA/data conditions, or `has-[selector]`.
The latter accepts a relative selector list (`has-[img,>a]`), with `_` for
spaces. Invalid selectors are unmatched. The subject aliases `open` and `inert`
are not relation states.

## Modes, Direction, and Environment

### Role and mode regions

`@dark` / `@light` inspect the final styled element's region:
`text-color:red-500@>p@dark` uses the child's region; pseudo-elements use their host.
They cannot both match; with no explicit mode, neither matches.

Each region uses its marker's values, falling back to `<html>` for omissions.
See [role and mode regions](setup.md#role-palettes-and-mode-regions) for attributes
and inheritance.

To add mode aliases, use
`presetStandard({ modeSelectors: { dark: ".night", light: ".day" } })`.
`data-css-mode` takes precedence; without it, matching both aliases selects
neutral mode. No `.dark` / `.light` aliases exist by default. Each alias match
starts a region, so `.night *` marks every descendant.

### Direction and media

`@rtl` / `@ltr` match ancestors with the corresponding `dir` attribute.
`@os-dark` / `@os-light` query the operating system independently of region mode.

Supported environment/media names:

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

Combine them with subject and responsive conditions:

```txt
outline-width:2@focus-visible@contrast-more
transition:none@motion-reduce
```

## Root Language

```html
<html lang="zh">
  <body><p lang="en" class="p:4 p:10@lang-zh">...</p></body>
</html>
```

`@lang-<tag>` matches the complete root `<html lang>` value, ignoring ASCII
case without trimming. Local `lang`, role palettes, and mode cannot override it;
targets and pseudo-elements use the same root.

- Use BCP 47 tags: `zh`, `zh-CN`, `zh-Hans`, `zh-Hans-CN`, `es-419`,
  `de-1996`, `en-u-ca-gregory`. Extlang, private-use (`x-project`), and
  grandfathered (`i-klingon`) forms also work. Validation checks structure,
  not registry membership; malformed subtags and non-ASCII characters are unmatched.
- Tag case is unrestricted: `@lang-zh-CN` and `@lang-zh-cn` match identically.
  Conventional spellings such as `zh-CN` and `zh-Hans` are useful but optional.
- `zh`, `zh-CN`, and `zh-Hans` match independently, with no parent fallback or
  alias canonicalization. `@lang-zh-CN` matches `lang="zh-cn"` or `lang="ZH-CN"`,
  but not `lang="zh"`, `lang="zh-Hans"`, or `lang=" zh-CN "`.
- `@!lang-en` also matches missing/empty root language.
  `@lang-en@lang-zh` never matches.
- The `lang-` prefix must be lowercase; it is reserved and cannot name a custom breakpoint.

Root language changes apply without regeneration or preflight. Scan/safelist
complete tokens and write `@` unescaped. Each HTML iframe uses its own root;
Shadow DOM/XML propagation is unsupported. Applications supply translation,
`dir`, and the SSR language.

Language guards add `0,1,0` specificity before existing wrappers;
`space-*` / `divide-*` remain zero. Conditions compose with shortcuts and
`@apply`. For case-insensitive language identity in `cn`, see
[merging](classes.md#merge-model); merging does not validate suffixes.

For quick translated labels and sections, use the
[direct language-condition pattern](patterns.md#multilingual-content).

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

Minimums and maximums are inclusive; combine them for a closed range:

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

Arbitrary forms: `@container-min-[475px]`, `@container-max-[60rem]`,
`@container-min-[475px]/sidebar`. These breakpoints are separate from element
size values `1c…9c`.

Customize them through programmatic `presetStandard({ containers })` only.
`{ containers: { sm: "30rem", card: "20rem" } }` merges with defaults and adds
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

Keep target state inside its segment:

```txt
text-color:red-500@>li:hover  # hovered li
text-color:red-500@>li@hover  # hovered classed subject
```

`@::<name>` requires a CSS identifier; escapes retain identity. Functional
pseudo-elements such as `@::part(tab):hover::before` accept Unicode arguments
without separating whitespace.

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

`&` is a simple selector. Put types and `*` before it: `@[li&]`,
`@[li.active&]`, `@[input&[type=text]]`. Classes, IDs, attributes,
pseudo-classes, and combinators may follow: `@[&.active]`, `@[&>div]`.
`@[li]`, `@[&li]`, and `@[li.active]` are unmatched.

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
