# Upgrade to TeaCSS 0.6.0

Upgrade all TeaCSS packages together, then rebuild generated CSS and application
bundles. 0.6.0 introduces breaking syntax and DOM context changes without built-in
compatibility aliases.

## Utility tokens

| Before | After |
| --- | --- |
| `divide-x`, `divide-y` | `divide-x-width:1`, `divide-y-width:1` |
| `space-x-reverse` | `space-x-reverse:on` |
| `space-y-reverse` | `space-y-reverse:on` |
| `space-a-reverse` | `space-a-reverse:on` |
| `space-c-reverse` | `space-c-reverse:on` |
| `mask-g-linear` | `mask-g-linear:on` |
| `mask-g-radial` | `mask-g-radial:on` |
| `mask-g-conic` | `mask-g-conic:on` |

Preserve importance and ordered suffix conditions:
`space-x-reverse!@hover` becomes `space-x-reverse:on!@hover`.
Activation accepts exactly `on`. `mask-g:linear` remains a separate single-source
utility. Audit class strings, recipes, shortcuts, safelists, `@apply`,
compile-class inputs, examples, fixtures, and programmatic token construction.
Retired tokens generate no CSS; `cn` preserves them as unknown tokens.

Check conflicting divider widths explicitly. `divide-x divide-x-width:2`
produced 1px; translating the pair produces 2px under canonical width ordering.
Keep only the intended width. Shortcuts and `@apply` preserve authored order
between values of the same canonical width rule.

## DOM attributes

TeaCSS context attributes use the `data-css-` prefix to reduce collisions with
component state. If you already use the unprefixed context attributes, rename
all four; old attributes are no longer automatic TeaCSS markers:

| Before | After | JavaScript property |
| --- | --- | --- |
| `data-theme` | `data-css-theme` | `dataset.cssTheme` |
| `data-mode` | `data-css-mode` | `dataset.cssMode` |
| `data-group` | `data-css-group` | `dataset.cssGroup` |
| `data-peer` | `data-css-peer` | `dataset.cssPeer` |

Update HTML/JSX, SSR templates, attribute selectors, `setAttribute` / `getAttribute`
/ `removeAttribute` calls, `dataset` reads/writes, and third-party theme-controller
configuration. Rebuild generated styles alongside markup. Rename only attributes
owned by TeaCSS; third-party `data-mode` or `data-theme` state stays independent.
An old theme/mode attribute no longer creates a region, and an old group/peer
attribute no longer activates relation conditions. Remove explicit aliases for
old attributes if they would reintroduce unwanted component matches.

For migrations from the previous class markers:

| Before | After |
| --- | --- |
| `class="theme-ocean"` | `data-css-theme="ocean"` |
| `class="dark"` / `class="light"` | `data-css-mode="dark"` / `data-css-mode="light"` |
| A custom mode class | `data-css-mode="the-mode"` |
| `class="group"` / `class="group/card"` | `data-css-group` / `data-css-group="card"` |
| `class="peer"` / `class="peer/field"` | `data-css-peer` / `data-css-peer="field"` |
| Official filter `data-mode="single"` | `data-filter-mode="single"` |

The filter rename also applies to `multiple`. Update JavaScript class toggles,
persisted preferences, and framework props. Theme selection must move from class
fragments, recipes, shortcuts, safelists, `@apply`, and `:css:` into markup or
component state. Choose one theme/mode when old markup carried several.

Only plain theme markers translate directly. `theme-ocean@hover` never activated
the plain theme scope; express intended conditional switching through state.

Named groups/peers also match anonymous conditions. Review newly activated
anonymous conditions near named markers. Multiple names use whitespace-separated
attribute values. HTML permits omitted values; JSX should use `data-css-group=""`
and `data-css-peer=""`. Boolean `true` is the literal name `true`; `undefined` removes
the attribute. Condition suffixes such as `@dark`, `@light`, `@group-hover`,
and `@peer-checked` retain their names. Native `lang` / `dir` attributes and the
Official filter's `data-filter-mode` are unchanged by the prefix migration.

## Official components

Install the complete `presetOfficial()` object; preserve its prose rules when
replacing shortcuts. Rebuild CSS after upgrading.

- Standard preflight now enforces `hidden` with `display:none!important` and
  case-insensitive `until-found` with `display:revert!important`. This covers
  Official, application and third-party components. Remove `hidden` to show an
  element; ordinary display utilities and inline styles no longer reveal it.
  Explicit `!important` declarations still follow the cascade. Default and
  on-demand preflight include these rules; with preflight disabled, supply your
  own. Use a `div` or `section` for discoverable `until-found` content; discovery
  follows the native behavior of the tag and browser. Modal/Sheet hidden state
  continues to stop motion immediately.
- Direction modifiers now update their direct parts under the same conditions.
  Parent input-grid and child affix-edge conditions compose independently.
- Keep Swap's native input before its direct faces. Indeterminate takes priority
  over active; reduced motion removes rotate/scale poses as well as transitions.
- Put each error directly in its `.field`, after the associated source. Automatic
  errors read direct controls and those directly inside `input-shell`,
  `floating-label` or `field-row`. For deeper/custom wrappers, declare
  `aria-invalid` on a supported direct source or control visibility explicitly.
  Nested fields no longer activate outer errors. Retain `aria-describedby`.
- Wrapped Toggle disabled feedback follows its direct input, including fieldsets.
  Dropdown's minimum inline size follows spacing step 32 and the viewport cap.
  Modal footer follows the spacing scale; direct modal padding overrides still
  require corresponding footer geometry.

## Region boundaries

A theme marker, mode marker, or configured mode alias starts a region for both
settings. Its own selections win; each omitted setting comes directly from
`<html>`. Ordinary descendants inherit this pair until the next region.

```html
<html data-css-theme="ocean" data-css-mode="dark">
  <body>
    <section data-css-theme="forest" data-css-mode="light">
      <p>Forest / light</p>
      <article data-css-mode="light">Ocean / light</article>
      <aside data-css-theme="desert">Desert / dark</aside>
    </section>
  </body>
</html>
```

Declare both attributes to retain both local settings at a nested boundary.
Empty/unknown values create neutral boundaries. Remove the final marker/alias to
rejoin the enclosing region. An HTML root without a mode uses base values and
activates neither `@dark` nor `@light`; set `data-css-mode="light"` for explicit light
behavior.

A partial local theme uses global configuration under its selected mode for
missing fields. Other named themes do not supply values. Missing managed keys
become `initial`. Check palettes, scales, aliases, and consumer `var()` fallbacks.
`preflightRoot` remains an additional declaration point within its existing
region, with authored specificity; it does not replace the document root.

`modeSelectors.dark/light` are optional aliases. Canonical attributes always work
and take precedence. Both aliases matching one element select neutral mode.
Retain old class selectors only as intentional configured aliases. A selector
such as `.night *` creates a region on every matching descendant.

Programmatic theme/mode names are literal strings. Empty names, NUL, and unpaired
surrogates fail validation, including after hooks and before prepared commits.

## Custom presets and rule helpers

- Ordinary static/dynamic rule inputs and effective matchers require top-level
  `property:value` syntax. Rewrite bare rules or register real compositions as
  shortcuts.
- Hooks cannot convert unregistered bare public input into an ordinary utility.
- Replace `makeShorthandRules` and its related types with explicit declaration
  builders or actual shortcuts.
- Remove `false` prefixes/names, `bareExclude`, and empty enum values. These forms
  are rejected; live rule registrations are validated on reuse.
- Registered shortcuts retain prefix access through internal expansion
  provenance. Caller-created expansion arrays and contexts cannot grant it.
- Standard owns no shortcuts. CSS layer placement does not establish ownership.

## Root language conditions

Use `p:10@lang-zh-CN` with `<html lang="zh-CN">`. There is no automatic `@zh`
alias. Language conditions accept complete BCP 47 tags, including
script, region, variant, extension, private-use, and grandfathered forms.
Tag case does not affect matching: `@lang-zh-CN` and `@lang-zh-cn` are equivalent.
Keep the `lang-` prefix lowercase and the full tag in application language
switchers; remove code that truncates tags with `split("-")[0]`.

`zh`, `zh-CN`, and `zh-Hans` are independent choices. Matching compares the
complete root attribute, ignoring ASCII case without trimming; there is no
parent fallback or alias canonicalization. Local `lang`, theme, and mode markers
cannot override this source. Set the root language in SSR and update it when the
application changes language; the application owns translations and `dir`.

Rename custom `theme.breakpoint` keys starting with lowercase `lang-`, including
CSS-entry declarations such as `--breakpoint-lang-en`. The prefix is reserved;
valid forms select root language, and invalid forms stay unmatched. `@max-<name>`
continues to use the existing breakpoint path. `cn` ignores ASCII language-tag
case within ordered conditions, including negation:
`cn("p:1@lang-zh-CN", "p:2@lang-zh-cn")` returns `"p:2@lang-zh-cn"`.
It preserves the winner's spelling; malformed survivors still emit no CSS.
Other condition case, order, and repetitions remain significant.

Language conditions need no preset options or preflight. Rebuild CSS from complete
scanned/safelisted tokens and check root updates, negative conditions, and local
language counterexamples. Real `lang` attribute values are excluded from editor
utility features; class tokens with `@lang-*` remain supported.

## Verification and release

Reinstall aligned 0.6.0 packages and update the VS Code extension. Context
attribute values are excluded from utility completion, hover, highlighting,
and references.

Check full/on-demand/minified output, CSS Modules and `@apply`, root updates,
local boundaries, relation states, reverse spacing, masks, and divider widths.
Region CSS requires native `@scope`, `:scope`, `:is()`, and `:where()` support.
Preserve these semantics in CSS optimizers. Reproducible browser fixtures are in
the [maintaining guide](maintaining.md#verification).

Run `bun run verify` before following the
[release procedure](maintaining.md#releases). A version commit and push do not
publish npm packages or a VSIX.

## Standard rule corrections

- Remove malformed declaration values rather than relying on raw fallback after
  failed bracket or variable decoding. Custom properties and `font-palette` now
  share declaration-boundary validation.
- Shorthand/component combinations follow canonical property order regardless
  of value spelling. Review combinations that relied on a shorthand accidentally
  resetting a retained child property, including `line-clamp` with display/overflow.
- Named shadows now use the target's theme-region layer list. Keep color overrides
  in `shadow-color` / `inset-shadow-color` / `text-shadow-color`; use explicit raw
  variables for complete runtime shadow values.
- Configured `DEFAULT` keys consistently reference unsuffixed scale variables.
  If preflight is disabled, provide those variables; use arbitrary literals where
  a fixed value is required. Do not define compensating `--*-DEFAULT` variables.
- Keyword-like animation names now select their keyframes, and numeric
  `iterations: 0` disables iterations as intended.

## Measured migration cost

Reproduce with `bun packages-presets/preset-standard/bench/regions.bench.ts --serve`.
The fixed fixture has four named themes, three modes, 24 variables, and 1,000
styled elements in 20 flat local regions. Measurements below use Apple M2 Max,
Bun 1.4.2, 30 samples after five warmups, and baseline commit `3ae0fe2c`.
The 0.5.2 column retains the recorded baseline; 0.6.0 was remeasured with the
`data-css-` attributes. Browser runs use a 1280 × 720 viewport at DPR 1, with
one engine at a time and no concurrent build.

| Build metric | 0.5.2 | 0.6.0 |
| --- | ---: | ---: |
| CSS bytes | 52,812 | 30,471 |
| Gzip bytes | 6,356 | 5,320 |
| Warm generation median | 6.625 ms | 4.149 ms |

| Browser | Flat root mode change | Root mode with local regions | One local theme change |
| --- | ---: | ---: | ---: |
| Chromium 153.0.8010.54 | 3.75 → 8.30 ms | 3.55 → 8.70 ms | 1.60 → 2.50 ms |
| Firefox 156.0 | 5 → 8 ms | 6 → 8 ms | 1 → 2 ms |
| WebKit 26.6 | 8 → 23 ms | 8.5 → 25 ms | 1.5 → 2 ms |

Each browser sample changes one marker and reads four computed-style fields on
all 1,000 elements, checking the resulting colors and opacity. It excludes paint.
Firefox/WebKit timers have coarser precision. Output and warm generation improve
for this fixture; root changes cost more because the new regions require explicit
resolution and invalidation. WebKit's 23–25 ms full-tree updates exceed a 16.7 ms
frame budget. Treat theme/mode switching as state changes and measure the actual
application before driving them continuously. These figures do not predict FPS
or arbitrary DOM/theme configurations.
