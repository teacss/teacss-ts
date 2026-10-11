---
name: teacss
description: "Write, debug, and upgrade TeaCSS projects: utilities, CSS configuration, component recipes, presets, and build integrations."
---

# TeaCSS

Inspect installed version, CSS entry, presets and markup; read relevant references.
Accepted values are prefix-specific.

## Working rules

```txt
(property:value | keyword)[!](@condition)*
```

- Use `property:value`, suffix conditions: `m-t:-2`, `p:4!@hover@md`.
  Conditions are ordered AND. Bare names require registered shortcuts; Standard has none.
- Text-flow layout uses logical properties, fixed geometry physical ones.
  Supported `s/e/u/n` mean inline-start/inline-end/block-start/block-end; see Standard.
- Keep complete tokens scan-visible. Dynamic candidates: `@safelist`;
  arbitrary values: `[CSS_value]`; supported variables: `$name|fallback`.
- Start with `@presets "standard,icons,official"`; remove unused presets.
  Customize: `@custom`, never teacss.config.* or @theme. teacss/adapters/host tool are dev dependencies.
- Component colors: role plus step (`bg-color:primary-800`). Neutral is structure
  (all steps); primary and the four states appear only in fixed forms (brand face
  `800`+`000`, value `900`, selection `200`/`300`, soft `200`+`950`, strong
  `900`+`neutral-100`); see Standard colors. Avoid component tokens, fixed colors,
  per-component aliases. Data categories, measurements and directions use a site
  dictionary: `@custom office "indigo";` then `bg-color:office-900`; see Setup.
  Six root `data-css-<role>` selectors choose palettes; Official supplies structure.
- Appearance and six palette selectors belong on html and inherit. Focus is bound
  once with `@custom focused "primary";` (default: neutral). Relations: data-css-group/peer.
  `d:none!@!lang-zh` handles translations. Language conditions match complete root
  html lang tags, ASCII case-insensitive; local lang only describes content.
- Import cn/recipe/types from application dependency @teacss/classes. Base:
  defaults; caller/compound: className. Astro/React own independent recipes/DOM/controllers;
  reuse Official CSS/Standard rules. No shared recipe.
- Background patterns require 0.6.7+; see Presets.

Diagnose with `unmatched: "error"` or `--unmatched error`: known/near-known prefixes,
unrelated classes ignored. cn does not validate CSS.

## Read by task

| Task | Reference |
| --- | --- |
| Upgrade 0.8.x/commons/patterns | [Upgrade](references/upgrading.md) |
| Install/entry/root palettes/distances | [Setup](references/setup.md) |
| Tokens/scanning/groups/shortcuts/helpers | [Syntax](references/syntax.md) |
| States/responsiveness/relations/language | [Conditions](references/conditions.md) |
| Directions/roles/scales/preflight/Tailwind | [Standard](references/standard.md) |
| Exact prefix/value | [Property index](references/properties/index.md), then its page |
| Gradients/filters/shadows/transforms/motion/SVG | [Composition](references/composition.md) |
| cn/recipe/variants/extension | [Classes](references/classes.md) |
| Icons/collections/modes/missing glyphs | [Icons](references/icons.md) |
| Official/patterns/typography/prose | [Presets](references/presets.md) |
| Vite/Astro/Rsbuild/Bun/PostCSS/Next.js/CLI | [Integrations](references/integrations.md) |
| Diagnostics/editor/inspector | [Tooling](references/tooling.md) |
| Recipe library/rule/adapter authors | [Integration authors](references/integration-authors.md) |
| Styling/components | [Design](references/design.md) (incl. enterprise radius), [patterns](references/patterns.md) |
