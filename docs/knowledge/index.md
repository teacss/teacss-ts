# 知识库（Knowledge）

本目录保存面向用户和维护者的背景、发布说明与迁移参考。

## Index

- [Preset Shortcuts Migration](preset-shortcuts-migration.md): move the
  structural catalogue from the CSS-import package `@teacss/shortcuts` to the
  explicit `@teacss/preset-shortcuts` preset while keeping Storybook helpers
  private.
- [Standard Shortcut Removal](preset-standard-shortcut-removal.md): move all
  preset-owned reusable compositions into application CSS or programmatic Core
  configuration.
- [CLI Explicit Preset Migration](cli-explicit-preset-migration.md): remove the
  CLI-only implicit Standard fallback and use `--preset standard` explicitly
  for standalone commands without a CSS entry.
- [Recipe Class-Field Migration](recipe-class-fields-migration.md): update
  top-level recipe bases from `styles` to `className`, update multi-element
  compound broadcasts from `parts` to `classKeys`, and align the reserved
  variant names.
- [Radius Utility Prefix Migration](radius-prefix-migration.md): move Standard
  border-radius classes from the former long-form family to the closed `rd*`
  family without renaming theme or native CSS radius concepts.
- [Composite Family Merge Alignment](composite-family-merge-alignment.md): all
  four composite families now drop an ordinary whole-surface token an important
  component has already overridden, as `scrollbar-color` always did.
- [Preset Icons Bundled Collections Migration](preset-icons-bundled-collections-migration.md):
  the icons preset bundles `lucide`, `carbon`, `flagpack`, and `crypto` and
  resolves them offline;
  move other collections, `cdn`, and `autoInstall` setups onto the
  `collections` option.
- [Build Integration Import Migration](build-integration-import-migration.md):
  move applications from retired `teacss/*` adapter facades to the owning
  `@teacss/*` packages.
- [Astro Integration Export Rename](astro-integration-export-rename.md):
  `@teacss/astro` renames its integration factory from `pluginTeacss` to
  `teacss`; the other adapters keep their plugin names.
- [XL Breakpoint Width Migration](xl-breakpoint-width-migration.md): the
  Standard preset narrows `theme.breakpoint.xl` from `1640px` to `1440px`;
  the four other named widths are unchanged.
- [Conditioned Space and Divide Selector Migration](conditioned-space-divide-selector-migration.md):
  a subject condition on `space-*`/`divide-*` now attaches to the subject
  instead of the child; unconditioned forms are unchanged.
- [TeaCSS 0.4.0 Release Notes and Migration](v04-release-and-migration.md):
  the three narrow condition and `@apply` breaking changes, the bundled-icon and
  directional-mark additions, and a search-and-fix checklist for updating from
  the 0.3.x line.
- [TeaCSS 0.3.0 Release Notes and Migration](v03-release-and-migration.md):
  the new package, configuration, syntax, and integration contracts, with a
  reversible migration checklist for users of the previous npm lines.
