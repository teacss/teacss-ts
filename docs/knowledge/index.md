# 知识库（Knowledge）

本目录保存面向用户和维护者的背景、发布说明与迁移参考。

## Index

- [Recipe Compound Style-Key Migration](recipe-style-keys-migration.md):
  update multi-element recipe broadcast compounds from `parts` to `styleKeys`
  while freeing `parts` and reserving `styleKeys` as a variant name.
- [Radius Utility Prefix Migration](radius-prefix-migration.md): move Standard
  border-radius classes from the former long-form family to the closed `rd*`
  family without renaming theme or native CSS radius concepts.
- [Build Integration Import Migration](build-integration-import-migration.md):
  move applications from retired `teacss/*` adapter facades to the owning
  `@teacss/*` packages.
- [TeaCSS 0.3.0 Release Notes and Migration](v03-release-and-migration.md):
  the new package, configuration, syntax, and integration contracts, with a
  reversible migration checklist for users of the previous npm lines.
