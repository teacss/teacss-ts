# Upgrade to 0.6.4

Confirm package publication; require Node.js 22.12.0+.

## From 0.6.3

| Old | New |
| --- | --- |
| `data-css-scheme` | `data-css-appearance` |
| `dataset.cssScheme` | `dataset.cssAppearance` |

Update html, SSR, controllers, selectors and tests; rebuild. No built-in alias.
Attribute values, html scope, priority, mode APIs/conditions and CSS
`color-scheme`/`appearance` stay unchanged.

Defaults change to primary=ink, neutral=gray; see [steps](standard.md#choosing-a-step).
To retain gray/sage, register `@primary "gray"; @neutral "sage";` and select
`data-css-primary="gray" data-css-neutral="sage"` on html. Lists never change defaults.

## Earlier versions

- `teacss`/adapters: dev dependencies; runtime helpers/types: `@teacss/classes`.
- `@preset` → `@presets`; `theme.rolePalettes` → CSS role lists;
  `data-css-mode` → `data-css-appearance` on html. `$scaling:0.5@sm` scales spacing.
- Recipe definition `className` → `defaults`; callers/compounds keep `className`.
  `createMerger`/`createReciper` → `cn`/`recipe`; remove merger options and preset
  `/merge` imports. Merge original fragments once.

Details: [setup](setup.md), [Classes](classes.md), [syntax](syntax.md).

## Removed APIs

| Removed | Replacement |
| --- | --- |
| `new TeacssGenerator(config, defaults)` / `TeacssGenerator.create(...)` | `await createGenerator(config, defaults)` from `@teacss/core` |
| `--write-transformed` / `writeTransformed` | `--rewrite` / `rewrite` |
| Directives `varStyle: false` | `applyVariable: false` |
| Directives `varStyle: "--x-"` | `applyVariable: "--x-apply"` (full name or array) |
| Icons processor `meta.icon` | `meta.name` |
| Standard constants `multiplerKeywords` | `multiplierKeywords` |

No compatibility aliases. Keep `import type { TeacssGenerator }`; replace
subclassing with wrappers, remove constructor/`instanceof` uses and await creation.

## Typography

With Standard + Official, exact same-condition/importance
`font-size:3x letter-spacing:3x line-height:3x` → `text-3x`.
For headings and merging, follow [typography](presets.md#typography).
Keep semantic names, weight and wrapping; heading 2x/3x leading follows spacing.

## Opt-in commons

Astro/React own recipes, DOM and controllers; share Official CSS.

- Choose `focus-shadow` or `focus-shadow-flat` on the focus owner; `cn` retains both.
  Avoid duplicate native focus. Match `shadow-outline-offset-color:*` to the surface.
- Exact `d:flex flex-direction:column gap:4 p:4` → `overlay-content`.
  Native outer: `popover-content p:0 gap:0`; padded Viewport inner:
  `overlay-content p:0`. Preserve geometry, scrolling and panel structure.

See [presets](presets.md) for defaults and overrides. Verify keyboard/pointer input,
clipping, scaling, root colors and open/closed DOM. CLI `--check` checks config;
`cn` does not validate CSS.
