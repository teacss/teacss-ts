# TeaCSS Reference Map

TeaCSS is an atomic CSS toolkit. Write `property:value` utilities with trailing
conditions, such as `p:4@hover`. Bare names are reserved for registered shortcuts.
Configuration lives in the CSS entry; start with
`@presets "standard,icons,official";` and remove unneeded presets explicitly.
Presets are never implicit. Components use the
seven numbered role colors directly; configure palette choices centrally.

Start with the [TeaCSS skill](teacss/SKILL.md) for core rules and task routing,
or [quick start](index.mdx) for a complete Vite setup. Read references as needed.

## Language and styles

- [Syntax](teacss/references/syntax.md): tokens, scanning, directives, shortcuts.
- [Conditions](teacss/references/conditions.md): states, breakpoints, DOM context, language.
- [Standard](teacss/references/standard.md): seven roles, palette steps, scales and preflight.
- [Property index](teacss/references/properties/index.md): exact prefixes and accepted values.
- [Composition](teacss/references/composition.md): gradients, shadows, filters, transforms, animation, SVG.
- [Classes](teacss/references/classes.md): `cn`, `recipe`, variants, types, extension.
- [Icons](teacss/references/icons.md): collections, modes, scanning, accessibility, and missing glyphs.
- [Presets](teacss/references/presets.md): Official components, patterns, prose.

## Application development

- [Upgrade to 0.8.x](teacss/references/upgrading.md): migration order, package boundaries, numbered typography adoption and verification.
- [Setup](teacss/references/setup.md): install packages, select global palettes and color scheme on html, and scale spacing.
- [Integrations](teacss/references/integrations.md): build adapters and CLI.
- [Tooling](teacss/references/tooling.md): diagnostics, editor, inspector.
- [Integration authors](teacss/references/integration-authors.md): custom rules, adapters, recipe libraries.
- [Design](teacss/references/design.md): map design choices to TeaCSS.
- [Patterns](teacss/references/patterns.md): complete component examples.
