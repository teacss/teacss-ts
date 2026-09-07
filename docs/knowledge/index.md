# Knowledge

Release notes and focused migration guides. Current behavior belongs in the
[v0 contract](../proposals/v00-teacss.md), not here.

## Current migrations

Repeated-instance shortcut collections now use explicit `-group` names:
[Avatar and stat group naming](shortcut-group-naming.md).

| Change                                                    | Guide                                                                   |
| --------------------------------------------------------- | ----------------------------------------------------------------------- |
| Articles consolidated into the prose shortcut family      | [Articles to Prose](articles-to-prose-migration.md)                     |
| Standard preflight now normalizes common HTML elements    | [Expanded Standard preflight](standard-preflight-expansion.md)          |
| Shortcuts moved to an explicit preset                     | [Preset shortcuts](preset-shortcuts-migration.md)                       |
| Breadcrumb shortcuts use singular component names         | [Breadcrumb naming](breadcrumb-shortcut-rename.md)                      |
| Tooltip placements use explicit inline-start/inline-end names | [Tooltip placement naming](tooltip-placement-rename.md)              |
| Standard no longer owns shortcuts                         | [Standard shortcut removal](preset-standard-shortcut-removal.md)        |
| Standalone CLI requires an explicit preset                | [CLI preset selection](cli-explicit-preset-migration.md)                |
| Recipe fields use `className` and `classKeys`             | [Recipe fields](recipe-class-fields-migration.md)                       |
| Radius utilities use the `rd*` family                     | [Radius prefixes](radius-prefix-migration.md)                           |
| Composite merge behavior is aligned                       | [Composite merging](composite-family-merge-alignment.md)                |
| Icons bundle four offline collections                     | [Bundled icons](preset-icons-bundled-collections-migration.md)          |
| Build adapters use direct `@teacss/*` imports             | [Build imports](build-integration-import-migration.md)                  |
| Astro factory is named `teacss`                           | [Astro export](astro-integration-export-rename.md)                      |
| `xl` is `1440px`                                          | [XL breakpoint](xl-breakpoint-width-migration.md)                       |
| Conditions on `space-*` and `divide-*` target the subject | [Conditioned selectors](conditioned-space-divide-selector-migration.md) |

## Focused interface reviews

- [Code mockup review and refinement](mockup-code-interface-review.md)
- [Shortcuts full interface review (in progress)](shortcuts-interface-review.md)

## Workflow evidence

- [Astra shortcut extraction review](astra-shortcuts-extraction-review.md):
  source coverage, landed extractions and consumer-owned differences.

- [History-to-skills review](history-to-skills-review.md): repeated decisions,
  reuse boundaries, verification gaps, and the three prioritized practices.

## Releases

- [TeaCSS 0.4.0](v04-release-and-migration.md)
- [TeaCSS 0.3.0](v03-release-and-migration.md)
