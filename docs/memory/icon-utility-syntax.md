# Icon Utility Syntax

Status: accepted and implemented.

- `@teacss/preset-icons` exposes one class grammar: `icon:<collection>-<icon-name>`.
- The value must include an Iconify collection. When known collection names overlap, the longest prefix determines the split and only that collection is loaded.
- `i-*`, `icon:<collection>:<icon>`, and configurable prefixes are not aliases.
- CSS helpers receive the raw qualified value, for example `icon("carbon-sun")`.
- `?mask`, `?bg`, and `?auto` are explicit mode overrides on the canonical class, not alternate names.
- Generated icon internals use the TeaCSS-owned `--tea-icon` variable.
- `@teacss/preset-icons/merge` publishes the grammar's lightweight merger plugin. The all-in-one `teacss` `cn` composes it by default; `@teacss/preset-standard/merge` remains standard-only.
- Runtime class merging checks lexical grammar only. Collection availability and icon existence remain generator-time concerns.
