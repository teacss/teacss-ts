# Knowledge

Release notes and focused migration guides. Current behavior belongs in the
[v0 contract](../proposals/v00-teacss.md), not here.

## Current migrations

| Change                                                    | Guide                                                                   |
| --------------------------------------------------------- | ----------------------------------------------------------------------- |
| Shortcuts moved to an explicit preset                     | [Preset shortcuts](preset-shortcuts-migration.md)                       |
| Shortcut modifiers share Standard direction codes         | [Shortcut direction modifiers](shortcut-direction-modifiers.md)         |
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

## Releases

- [TeaCSS 0.4.0](v04-release-and-migration.md)
- [TeaCSS 0.3.0](v03-release-and-migration.md)
