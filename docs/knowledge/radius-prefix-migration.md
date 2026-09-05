# Radius Utility Prefix Migration

Standard radius utilities now use the closed `rd*` family. The retired
`radius*` forms have no compatibility aliases. Values, declarations,
conditions, importance, and merge behavior are unchanged; only class prefixes
change.

## Mapping

| Previous                                | Replacement                         | Target           |
| --------------------------------------- | ----------------------------------- | ---------------- |
| `radius:`                               | `rd:`                               | all corners      |
| `radius-t:` / `-r:` / `-b:` / `-l:`     | `rd-t:` / `-r:` / `-b:` / `-l:`     | physical sides   |
| `radius-s:` / `-e:` / `-u:` / `-n:`     | `rd-s:` / `-e:` / `-u:` / `-n:`     | logical sides    |
| `radius-tl:` / `-tr:` / `-br:` / `-bl:` | `rd-tl:` / `-tr:` / `-br:` / `-bl:` | physical corners |
| `radius-ss:` / `-se:` / `-es:` / `-ee:` | `rd-ss:` / `-se:` / `-es:` / `-ee:` | logical corners  |

Examples:

```text
radius:3x                   -> rd:3x
radius-t:[10px_28px]@hover -> rd-t:[10px_28px]@hover
radius-ss:$cornerRadius!@md -> rd-ss:$cornerRadius!@md
```

There is no bare `rd`, `rd-x:`, `rd-y:`, `rd-a:`, `rd-c:`, or
`rd-d:` utility. See the
[border-radius reference](../../skills/teacss/references/properties/border-radius.md)
for accepted values.

## Unchanged names

Do not rename `theme.radius`, `--radius-*`, `--T-radius-factor`, native
`border-*-radius` properties, application CSS variables, semantic internal
filenames, or the separate `corner:*` family.

`cn` is vocabulary-blind: it may preserve an obsolete `radius*` token even
though Standard emits no CSS. Generator output, not merged text, proves the
migration.

## Migrate

Replace complete class prefixes in markup, recipe definitions, `@apply`,
shortcuts, tests, and snapshots. Review dynamic construction separately and
prefer complete static `rd*` candidates.

A token-aware search pattern is:

```regex
(?<![A-Za-z0-9_-])radius(?=(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e|u|n))?:(?![\s{]))
```

Review every replacement; a global replacement of the word `radius` will
corrupt valid CSS and theme names.

Then regenerate application artifacts and check all-corner, side, logical,
arbitrary, important, and conditioned forms. Search for remaining live tokens:

```sh
rg -n --pcre2 '(?<![A-Za-z0-9_-])radius(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e|u|n))?:(?![\s{])' src
```

Keep the dependency update, source changes, and generated output reversible
together. A rollback must restore all three and pin a release that still
supports `radius*`.
