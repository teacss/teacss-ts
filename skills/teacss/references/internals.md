# Internals

Use this reference when modifying TeaCSS packages, package boundaries, config
loading, generators, language service, runtime behavior, or Storybook internals.

## Pipeline

Keep concerns separated:

```txt
parse -> condition resolution -> normalization -> rule matching -> generation -> tooling
```

Do not push preset vocabulary into token parsing. Do not push output-specific
assumptions into early syntax parsing unless the feature requires it.

## Package Map

| Package | Role |
| --- | --- |
| `@teacss/core` | Engine mechanism: token parsing, conditions, rules, layers, generator, shortcuts. |
| `@teacss/config` | CSS entry discovery and directive resolution. |
| `@teacss/runtime` | Build runtime context, content extraction, transformers, layer orchestration. |
| `@teacss/autocomplete` | Utility suggestions for partial tokens and editor positions. |
| `@teacss/rule-helpers` | Preset authoring helpers and value resolvers. |
| `@teacss/preset-standard` | Standard utility vocabulary, theme defaults, conditions, preflights, merge metadata. |
| `@teacss/preset-icons` | Iconify-backed CSS icon utilities. |
| `@teacss/directives` | Shared CSS directive transforms: `@apply`, `@screen`, `theme()`, `icon()`. |
| `@teacss/vite`, `@teacss/astro`, `@teacss/rsbuild`, `@teacss/bun`, `@teacss/postcss`, `@teacss/cli` | Build and CLI integrations. |
| `@teacss/language-service`, `@teacss/language-server`, `@teacss/vscode` | Editor intelligence and LSP integration. |
| `teacss` | Public all-in-one package with `cn` and subpath exports. |

## CSS Entry And Config

`@teacss/config` resolves the CSS entry from:

1. `package.json` field `"teacss": { "entry": "..." }`
2. `./index.css`
3. `./src/index.css`

The entry can contain:

```css
@preset "teacss/preset-standard";
@source "./src/**/*.{ts,tsx}";
@custom { --color-brand-500: #7c3aed; }
@teacss;
```

Missing `@preset` means no implicit default and no utilities. App-level JS rule
configuration is not part of TeaCSS v0.

## Rules And Vocabulary

Rules live under `packages-presets/preset-standard/src/rules/` grouped by CSS
module. Static rules are preferred for fixed enumerations. Dynamic rules should
use anchored prefixes when possible so they can enter prefix buckets.

Vocabulary categories align with generated Storybook pages. If rules move or
change, inspect:

- `stories/_vocab/`
- `stories/<category>/`
- `scripts/gen-vocab.mjs`
- `docs/knowledge/vocabulary.md`

## Merge Behavior

Runtime `cn` is a merger, not a sorter. Conflict footprints are preset-owned.
When adding utilities that overlap existing CSS properties, update tests and
merge metadata so `cn` removes the earlier conflicting token correctly.

## Source Transformers

The standard preset can enable source transformers such as `:css:` compile-class
in integrations that support source transforms. Verify integration support
before promising a transformer works in every build pipeline.

Compile-class registers generated shortcuts and invalidates the generator when
the transformed source changes. It should stay in the source-transform phase, not
in token parsing or rule matching.

## Storybook

Storybook is both documentation and coverage:

- Navigation grouping is configured in `.storybook/preview.tsx`.
- Generated vocabulary pages use `stories/_vocab/tables.generated.json`.
- Authored demos live in `stories/<category>/`.
- Demo class tokens are checked by `scripts/check-demo-classes.mjs`.

When updating demos, keep examples adjacent to the relevant property section so
users see rule tokens and visual output together.

## Performance Guidance

- Measure before optimizing.
- Prefer static maps for fixed keyword utilities.
- Anchor dynamic matchers by prefix where possible.
- Treat fallback dynamic rules as the expensive last resort.
- Preserve byte-stability in generated CSS unless behavior intentionally
  changes.
