---
name: teacss
description: "Write, debug, configure, and upgrade TeaCSS projects: property:value@condition utilities, the CSS entry (@presets, @source, @custom), role colors, component recipes with @teacss/classes, the Standard, Icons and Official presets, and Vite, Astro, Rsbuild, Bun, PostCSS, Next.js and CLI builds. Use whenever a project has a @teacss; CSS entry, @teacss/* dependencies, or classes such as p:4@hover, even when the request is phrased in Tailwind terms."
---

# TeaCSS

TeaCSS is an atomic CSS toolkit whose class names read like CSS declarations.
One grammar covers every utility:

```txt
property:value[!](@condition)*

p:4   m-t:-2   bg-color:primary-800@hover   d:flex!@md   grid-columns:[1fr_2fr]
```

The first top-level colon separates property and value; `()` and `[]` protect
their contents. `!` after the value makes the
declaration important. Each `@condition` suffix adds a state, breakpoint,
selector or media query, and a chain means AND. A token that matches no rule
emits no CSS and reports nothing by default, so verify before you finish.

## Workflow

1. Find the CSS entry. Discovery checks `package.json#teacss.entry`, then
   `./index.css`, then `./src/index.css`. Read its `@presets` list: only listed
   presets supply utilities and shortcuts. New projects start with
   `@presets "standard,icons,official";` and drop the presets they do not use.
2. Check the installed `@teacss/core` version in the lockfile. This skill describes
   0.10.x. For a project behind 0.10.0, read [Upgrade](references/upgrading.md)
   before changing classes; it also covers adopting Official commons and
   background patterns in an existing codebase.
3. Look up every prefix or value you have not seen in this skill in the
   [property index](references/properties/index.md) and open its page. Each
   prefix accepts its own values: `p:4` is `calc(var(--spacing) * 4)` (1rem by
   default), `border-width:2` is `2px`, `rotate:45` is `45deg`,
   `transition-duration:150` is `150ms`, `brightness:50` is `50%`.
4. Verify. Run the CLI with `--unmatched error`, or pass `{ unmatched: "error" }`
   to the build adapter, and fix every reported token. The report catches wrong
   values on known and near-known prefixes (`bg-colour:primary-200`) but not
   foreign syntax such as `p-4` or a bare `flex`, so also compare your classes
   with the table below. See [Tooling](references/tooling.md).

## Translate Tailwind habits

TeaCSS has no `p-4`-style utilities, no `hover:` prefix conditions, no `full`,
and no `50` or `250` color steps. Keep the CSS intent and change the spelling.
The complete table is in [Standard](references/standard.md#translating-tailwind-intent).

| Tailwind habit | TeaCSS |
| --- | --- |
| `p-4`, `-mt-2`, `mx-auto` | `p:4`, `m-t:-2`, `m-x:auto` |
| `hover:bg-blue-500`, `md:flex` | `bg-color:primary-800@hover`, `d:flex@sm` (see breakpoints) |
| `flex`, `grid`, `hidden`, `relative` | `d:flex`, `d:grid`, `d:none`, `pos:relative` |
| `items-center justify-between` | `ali:center juc:space-between` |
| `w-full`, `h-screen` | `w:100%`, `h:screen` |
| `rounded-lg`, `rounded-full` | `rd:4x` (8px), `rd:9999px` for a pill or `rd:50%` for a circle |
| `text-sm font-semibold text-center` | `font-size:2x font-weight:600 text-align:center` |
| `border border-gray-200` | `border-width:1 border-color:neutral-500` |
| `z-10`, `top-0`, `inset-0` | `z-index:10`, `i-t:0`, `i:0` |
| `gap-x-4`, `grid-cols-3`, `col-span-2` | `gap-column:4`, `grid-columns:3`, `grid-column-span:2` |
| `duration-150`, `scale-105` | `transition-duration:150`, `scale:105` |
| `dark:bg-gray-900` | nothing: one role step serves both appearances |

Breakpoints are wider than Tailwind's: `@xs` 520px, `@sm` 768px, `@md` 1024px,
`@lg` 1280px, `@xl` 1440px. Tailwind's `md:` (768px) is `@sm`; use
`@min-[768px]` for an exact threshold.

## Rules

- **Values are prefix-specific.** Each property page lists the names, numbers,
  scales and units a prefix accepts. `[value]` holds raw CSS with `_` for a
  space: `grid-columns:[repeat(3,_1fr)]`. `$name` reads `var(--name)` and
  `$name|fallback` adds a fallback. Anything else emits nothing.
- **A bare name works only as a registered shortcut.** Standard registers none,
  so `flex` and `btn` do nothing with Standard alone. Official supplies
  component shortcuts (`btn`, `card`, `table`); applications add their own with
  `@shortcut`. Write `d:flex`.
- **Edge letters are fixed.** `s` inline-start, `e` inline-end, `u` block-start,
  `n` block-end; `t r b l` are physical edges; `x y` physical axes;
  `inline block` logical axes. Use logical edges for text-flow layout and
  physical ones for fixed geometry. `is/ie/bs/be`, `pt:` and `mt:` do not exist.
- **Write complete static tokens.** The scanner reads source text, so
  `"p:" + n` and runtime-built fragments produce no CSS. Put dynamic candidates
  in `@safelist "..."` and share conditions with groups: `{p:4;m:2}@hover`. In
  Vite, a plain `.js` or `.ts` module needs `// @teacss-include` to be scanned.
- **Configure in CSS, not in a config file.** `@presets`, `@source`, role lists
  such as `@primary "gray,blue";` and `@custom` theme values live in the CSS
  entry or its `@import`s; `@shortcut` and `@safelist` may also sit in
  `@source`-matched CSS. There is no `teacss.config.*` and no `@theme`.
  The build adapters, presets and the host tool such as `vite` are dev
  dependencies; `@teacss/classes` is a runtime dependency.
- **Colors are a role plus a step, never a physical palette.** Write
  `bg-color:primary-800`, `text-color:neutral-950`, `border-color:neutral-500`.
  Steps are `000 100 150 200 300 400 500 600 700 800 850 900 950`. `neutral`
  builds structure with every step. `primary` (signal) and the state roles
  `success`, `warning`, `failure`, `general` appear only in fixed forms: brand
  face `800` with `000` text (`850` hovered), value `900`, selection
  `200`/`300`, soft `200` with `950` text, strong `900` with `neutral-100` text.
  Hover is neutral (`neutral-300` rows). The palette behind each role and the
  dark appearance are chosen on `<html>` (`data-css-primary="blue"`,
  `data-css-appearance="dark"`), so one step serves both modes and you never
  add dark classes. The focus ring is `outline-color:focused-900`; `focused`
  follows neutral unless the entry binds `@custom focused "primary";`. Data
  categories, measurements and directions use a site dictionary:
  `@custom office "indigo";` in the entry, then `bg-color:office-900`. Do not
  add fixed literal colors or per-component color aliases. See [Standard colors](references/standard.md#colors).
- **Appearance, palettes and language are read from `<html>`.** `@dark` and
  `@light` follow `data-css-appearance`; `@lang-zh-CN` matches the complete
  `<html lang>`, ignoring ASCII case, and a translation hides each alternative
  with one guard, `d:none!@!lang-zh`
  ([pattern](references/patterns.md#multilingual-content)). Relations need markers: `data-css-group`
  with `@group-hover`, `data-css-peer` with `@peer-checked`, and `@in-focus`
  for any ancestor without a marker.
- **Runtime classes come from `@teacss/classes`.** `cn` merges conflicting
  tokens by prefix and condition chain but validates nothing:
  `cn("p:4", "p:bogus")` returns `"p:bogus"`. `recipe` takes `defaults`,
  `variants`, `defaultVariants` and `compoundVariants` with `className`;
  callers pass `className`, which is merged last.

## Read by task

| When you need to | Read |
| --- | --- |
| Install, write the entry, pick palettes and modes, change root spacing | [Setup](references/setup.md) |
| Token grammar, groups, `@apply`, `@shortcut`, `:css:`, layers | [Syntax](references/syntax.md) |
| States, breakpoints, container queries, group and peer, `@dark`, language, arbitrary selectors | [Conditions](references/conditions.md) |
| Scales, density, edge letters, color steps, preflight, Tailwind translation | [Standard](references/standard.md) |
| The exact prefix and accepted values for one CSS property | [Property index](references/properties/index.md), then its page |
| Gradients, filters, shadows, transforms, animation, scrollbars, SVG paint | [Composition](references/composition.md) |
| `cn`, `recipe`, variants, component props | [Classes](references/classes.md) |
| Icon names, sizing, color modes, a missing glyph, custom collections | [Icons](references/icons.md) |
| Official shortcuts (`btn`, `card`, `table`, looks, site frame), background patterns, prose | [Presets](references/presets.md) |
| Vite, Astro, Rsbuild, Bun, PostCSS, Next.js, CLI, engine choice | [Integrations](references/integrations.md) |
| Unmatched-token diagnostics, VS Code, inspector | [Tooling](references/tooling.md) |
| Color, typography, radius, layout, motion and accessibility decisions | [Design](references/design.md) |
| Copyable button, field, card, dialog, menu, table, report and translation markup | [Patterns](references/patterns.md) |
| Upgrading an older project, adopting Official commons, migrating background patterns | [Upgrade](references/upgrading.md) |
| Writing a recipe library, preset or build adapter | [Integration authors](references/integration-authors.md) |
