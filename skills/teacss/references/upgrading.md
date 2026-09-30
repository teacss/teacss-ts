# Upgrade to 0.6.3

Inspect installed support; confirm package publication before installation.
Keep compatible hosts/package manager; require Node.js 22.12.0+.

## Migration

- `teacss`/adapters: dev dependencies. Runtime Classes imports/types:
  application dependency `@teacss/classes`.
- `@preset` → `@presets`; `theme.rolePalettes` → CSS role lists;
  `data-css-mode` → `data-css-scheme`. Scheme/roles work only on html.
  Update SSR/controllers/selectors together; `$scaling:0.5@sm` scales spacing.
- Recipe definition `className` → `defaults`; caller/compound keeps `className`.
  `createMerger`/`createReciper` → `cn`/`recipe`; remove merger options and
  preset `/merge` imports. Keep raw fragments until final merge.

Details: [setup](setup.md), [Classes](classes.md), [integrations](integrations.md),
[library runtime](integration-authors.md), [syntax](syntax.md).

## Typography

With Standard + Official, an exact same-condition/importance triple
`font-size:3x letter-spacing:3x line-height:3x` becomes `text-3x`.
Compare tracking before converting size/leading pairs. Choose `heading-1x…9x`
by the [mapping](presets.md#typography), preserving weight, semantics and wrapping.
Keep semantic `text-body`/`text-control`; only heading 2x/3x leading follows spacing.
`cn("text-3x", "heading-5x")` keeps `heading-5x`; conditions/importance apply.

## Opt-in commons

0.6.2 users need no automatic migration. Astro/React own recipes, variants,
DOM and controllers; share Official CSS tokens, not a recipe module.

- Choose one `focus-shadow` or `focus-shadow-flat` on the focus owner; do not
  stack with existing native focus owners. `cn` retains both modes. Set ring
  color for the surface; spaced gap defaults to white, so provide matching
  `shadow-outline-offset-color:*` on that same element. Geometry stays fixed.
- Exact `d:flex flex-direction:column gap:4 p:4` becomes `overlay-content`.
  Native outer: `popover-content p:0 gap:0`; inner: `overlay-content`.
  Padded Viewport inner: `overlay-content p:0`; keep width deduction, scrolling
  and current/previous panels. Preserve HoverCard/grid-menu layouts.

See [presets](presets.md) for overrides/forced colors. Rebuild and verify Tab,
pointer inputs, clipping, scaling, root colors and open/closed DOM in browsers.
CLI `--check` checks configuration; `cn` does not validate CSS.
