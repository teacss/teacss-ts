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

## CSS entry and palettes

Use `@presets "standard,official";` instead of singular `@preset`. Preserve order;
multiple declarations append. Each imported relative module resolves from its CSS
file. Items are trimmed literal module names; empty items, trailing/escaped commas,
nested directives and missing semicolons fail. A module path containing a comma
needs a wrapper module. CLI `--preset` and programmatic `presets` are unchanged.

Standard now owns seven 12-step roles: primary → gray, neutral → sage, focused → neutral,
success → jade, warning → amber, failure → red, general → blue. It no longer supplies semantic
background/foreground/border/emphasis defaults, and Official adds none. Components
use numbered roles; `$color-*` syntax still works with application variables.

```css
@presets "standard,official";
@primary "gray,gold,red,blue";
@neutral "sage,slate";
@focused "gray,blue";
@success "jade,green";
@warning "amber,orange";
@failure "red,ruby";
@general "blue,cyan";
@teacss;
```

These lists enable selections, without changing defaults. Sources require all
12 base steps and cannot reference role variables, even indirectly or in a mode.
Repeated CSS lists union; programmatic `theme.rolePalettes` arrays replace per
role and `[]` clears a role. No file scanning is needed for dynamically set attributes.

Focused now follows the active neutral palette instead of gray. Omit `@focused`
for this behavior; declaring alternatives alone does not change it. To preserve
a gray focus color, declare `@focused "gray";` and select
`data-css-focused="gray"` on HTML or a local region.

Official no longer installs `design.ts` or its 44 semantic color aliases. Replace
uses with numbered Standard roles, including inside shortcuts, recipes and CSS.
Remove application overrides of retired aliases; choose palettes centrally instead.

| Former token/use | Direct role step |
| --- | --- |
| background, card, popover | neutral-100 |
| foreground and card/popover foregrounds | neutral-950 |
| border | neutral-500 |
| primary / neutral / focused / success / warning / failure / general | same role, step 900 |
| `<role>-background` | same role, step 150 |
| primary/neutral-background-hover | same role, step 300 |
| primary/neutral-background-active | same role, step 400 |
| `<role>-foreground` | same role, step 950 |
| `<role>-border` | same role, step 500 |
| primary/neutral-border-strong | same role, step 900 |
| primary/neutral-solid / solid-hover / solid-foreground | same role, steps 900 / 950 / 100 |
| backdrop | neutral-950/32 (tint now follows palette and mode) |
| muted / readonly / placeholder | neutral-150 surface / neutral-900 text |
| accent / selected | primary-200 / primary-400 surface |
| ring / invalid | focused-900 / failure-900 |
| info / destructive | general / failure with a step appropriate to the use |

For example, `bg-color:$color-primary-background` becomes `bg-color:primary-150`;
CSS `var(--color-foreground)` becomes `var(--color-neutral-950)`. These replacements
preserve existing color values except backdrop. For new UI backgrounds, use
200/300/400 for normal/hover/active and 950 text. Check foreground contrast before
using 800/850 solid fills; no palette guarantees fixed-white foregrounds. Decorative
500 borders do not guarantee control contrast; 900 is used for strong boundaries
and focus outlines. The Theme Storybook page now owns the color guidance.

## DOM attributes

Replace whole theme selection with independent palette selection. For example,
replace a former ocean theme with `data-css-primary="blue"` only after declaring
`@primary "blue";`. `data-css-theme`, `theme.themes` and `@custom theme` have been
removed; the configuration forms throw errors and the old attribute is ordinary
application data. Move global scales to `@custom`, color modes to `@custom dark`,
and non-color component variants to recipes or application CSS.

Use `data-css-mode`, `data-css-group`, and `data-css-peer` for TeaCSS context.
Update HTML/JSX, SSR, selectors, dataset reads/writes and state controllers.
Unprefixed third-party attributes remain independent. Former `dark` / `light`
classes become `data-css-mode="dark"` / `"light"`; group/card becomes
`data-css-group="card"`, peer/field becomes `data-css-peer="field"`.
Official filter's state uses `data-filter-mode="single"` / `"multiple"`.

Named groups/peers also match anonymous conditions. Multiple names are
whitespace-separated. HTML permits `data-css-group` / `data-css-peer`; use `=""`
in JSX. Boolean true is the literal name `true`; undefined removes the marker.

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

Any role attribute, mode attribute or configured mode alias starts a region for
all eight dimensions. Each selects its own value, then root HTML, then the
configured default. Intermediate regions do not fill omitted dimensions.

```html
<html data-css-primary="gray" data-css-mode="dark">
  <body>
    <section data-css-primary="red" data-css-mode="light">
      <p>Red / light</p>
      <article data-css-neutral="slate">Gray / dark / slate</article>
    </section>
  </body>
</html>
```

Empty, unknown and undeclared selections reset that dimension to the configured
default, blocking root fallback. Removing the last marker rejoins the enclosing
region. No explicit mode activates neither `@dark` nor `@light`. Aliases remain
optional; canonical mode wins and two matching aliases select neutral mode.
`preflightRoot` is an extra declaration point in the existing region.
Palette selection changes numbered color steps only. Global shadow geometry,
spacing and radii no longer switch with a region. On-demand preflight follows all
configured alternatives for used steps; disabled preflight requires application variables.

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
- Named shadows now use the global configured layer list. Keep color overrides
  in `shadow-color` / `inset-shadow-color` / `text-shadow-color`; use explicit raw
  variables for complete runtime shadow values.
- Configured `DEFAULT` keys consistently reference unsuffixed scale variables.
  If preflight is disabled, provide those variables; use arbitrary literals where
  a fixed value is required. Do not define compensating `--*-DEFAULT` variables.
- Keyword-like animation names now select their keyframes, and numeric
  `iterations: 0` disables iterations as intended.

## Performance verification

Run `bun packages-presets/preset-standard/bench/regions.bench.ts --serve` to measure
four selectable palettes, three modes and 1,000 elements on the target machine.
Role bindings grow independently rather than multiplying across roles and modes.
The fixture measures marker changes plus computed-style reads, excluding paint.
Previous whole-theme measurements do not describe this implementation.
