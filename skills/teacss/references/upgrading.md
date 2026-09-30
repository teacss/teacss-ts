# Upgrade to 0.6.3

Confirm package publication and host compatibility; require Node.js 22.12.0+.

## Migration

- `teacss`/adapters: dev dependencies. Runtime imports/types:
  application dependency `@teacss/classes`.
- `@preset` → `@presets`; `theme.rolePalettes` → CSS role lists;
  `data-css-mode` → `data-css-scheme`. Scheme/roles work only on html.
  Update SSR/controllers/selectors together; `$scaling:0.5@sm` scales spacing.
- Recipe definition `className` → `defaults`; caller/compound keeps `className`.
  `createMerger`/`createReciper` → `cn`/`recipe`; remove merger options and
  preset `/merge` imports. Keep raw fragments until final merge.

Details: [setup](setup.md), [Classes](classes.md), [integrations](integrations.md),
[library runtime](integration-authors.md), [syntax](syntax.md).

## Removed APIs

Update callers directly; no compatibility aliases remain.

| Removed | Replacement |
| --- | --- |
| `new TeacssGenerator(config, defaults)` / `TeacssGenerator.create(...)` | `await createGenerator(config, defaults)` from `@teacss/core` |
| `--write-transformed` / `writeTransformed` | `--rewrite` / `rewrite` |
| Directives `varStyle: false` | `applyVariable: false` |
| Directives `varStyle: "--x-"` | `applyVariable: "--x-apply"` (full name or array) |
| Icons processor `meta.icon` | `meta.name` |
| Standard constants `multiplerKeywords` | `multiplierKeywords` |

Keep `import type { TeacssGenerator }`; replace subclassing with wrappers and
remove constructor/`instanceof` uses. Await creation before any generator access.

## Typography

With Standard + Official, replace exact same-condition/importance triples
`font-size:3x letter-spacing:3x line-height:3x` with `text-3x`.
Compare tracking for size/leading pairs; choose `heading-1x…9x` by the
[mapping](presets.md#typography). Preserve weight, semantics and wrapping.
Keep `text-body`/`text-control`; only heading 2x/3x leading follows spacing.
`cn("text-3x", "heading-5x")` keeps `heading-5x`; conditions/importance apply.

## Opt-in commons

Astro/React own recipes, variants, DOM and controllers; share Official CSS tokens.

- Put one `focus-shadow` or `focus-shadow-flat` on the focus owner, avoiding
  existing native focus owners. `cn` retains both. Set ring color and matching
  `shadow-outline-offset-color:*` on that element; gap defaults to white.
  Geometry stays fixed.
- Exact `d:flex flex-direction:column gap:4 p:4` → `overlay-content`.
  Native outer: `popover-content p:0 gap:0`; inner: `overlay-content`.
  Padded Viewport inner: `overlay-content p:0`. Preserve width deduction,
  scrolling, current/previous panels and HoverCard/grid-menu layouts.

See [presets](presets.md) for overrides/forced colors. Rebuild; verify Tab,
pointer input, clipping, scaling, root colors and open/closed DOM in browsers.
CLI `--check` checks configuration; `cn` does not validate CSS.
