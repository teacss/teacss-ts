# Radius Utility Prefix Migration

TeaCSS now authors Standard border-radius utilities with the closed `rd*`
prefix family. The previous `radius*` class prefixes are retired without
compatibility aliases.

This is a class-token rename, not a change to radius values or emitted
declarations. Each replacement keeps its existing theme values, arbitrary
values, variables, important marker, suffix conditions, physical or logical
corner ownership, and declaration order. The generated class selector changes
to the corresponding `rd*` spelling.

## Prefix mapping

| Previous prefix | Replacement prefix | CSS target |
| --- | --- | --- |
| `radius:` | `rd:` | all corners through `border-radius` |
| `radius-t:` | `rd-t:` | physical top corners |
| `radius-r:` | `rd-r:` | physical right corners |
| `radius-b:` | `rd-b:` | physical bottom corners |
| `radius-l:` | `rd-l:` | physical left corners |
| `radius-s:` | `rd-s:` | logical inline-start corners |
| `radius-e:` | `rd-e:` | logical inline-end corners |
| `radius-u:` | `rd-u:` | logical block-start corners |
| `radius-n:` | `rd-n:` | logical block-end corners |
| `radius-tl:` | `rd-tl:` | physical top-left corner |
| `radius-tr:` | `rd-tr:` | physical top-right corner |
| `radius-br:` | `rd-br:` | physical bottom-right corner |
| `radius-bl:` | `rd-bl:` | physical bottom-left corner |
| `radius-ss:` | `rd-ss:` | logical start-start corner |
| `radius-se:` | `rd-se:` | logical start-end corner |
| `radius-es:` | `rd-es:` | logical end-start corner |
| `radius-ee:` | `rd-ee:` | logical end-end corner |

For example:

```txt
radius:3x                         -> rd:3x
radius-t:[10px_28px]@hover       -> rd-t:[10px_28px]@hover
radius-ss:$cornerRadius!@md       -> rd-ss:$cornerRadius!@md
```

There is no bare `rd` utility. The family does not add `rd-x:`, `rd-y:`,
`rd-a:`, `rd-c:`, `rd-d:`, or long direction-name aliases.

## No compatibility alias

The Standard preset no longer matches `radius:*` or `radius-*:*`, does not
offer those prefixes through autocomplete, and emits no CSS for them. This
keeps one canonical authoring vocabulary instead of teaching both an old and a
new spelling.

The runtime `cn` helper merges class syntax but does not validate whether a
token can generate CSS. A retired `radius*` token may therefore remain in the
string returned by `cn` as an opaque token even though the Standard generator
emits no rule for it. Do not use `cn` output as proof that migration is
complete.

## What remains unchanged

Do not rename radius concepts that are not TeaCSS class prefixes:

- the Standard theme key remains `theme.radius`;
- generated theme variables remain `--radius-*`;
- the factor variable remains `--T-radius-factor`;
- native CSS properties remain `border-radius` and the physical or logical
  `border-*-radius` longhands;
- CSS variable names such as `--card-radius` and value references such as
  `$cornerRadius` remain application-owned;
- internal helpers and filenames may retain `radius` when they describe CSS
  semantics;
- the separate `corner:*` and `corner-shape:*` utility families remain
  unchanged.

The current accepted values and examples are documented in the
[border-radius property reference](../../skills/teacss/references/properties/border-radius.md).

## Safe migration

Migrate the TeaCSS package update and application source in one reversible
change.

1. Replace complete class prefixes according to the table above in markup,
   component class strings, recipe definitions, `@apply` declarations, custom
   shortcuts, tests, and snapshots.
2. Review dynamically assembled class names separately. TeaCSS source scanning
   expects complete static candidates, so prefer writing the resulting `rd*`
   tokens explicitly.
3. Regenerate generated CSS, vocabulary data, or snapshots owned by the
   application.
4. Run both the development and production builds and inspect representative
   all-corner, side, logical, arbitrary-value, important, and conditioned
   utilities.

A regex-capable, token-aware editor can replace only the `radius` portion of
the retired prefixes with `rd` by searching for:

```regex
(?<![A-Za-z0-9_-])radius(?=(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e|u|n))?:(?![\s{]))
```

Review every replacement. Do not use a global text replacement for the word
`radius`; it would corrupt valid theme keys, CSS variables, native properties,
prose, and internal semantic names.

## Verification

Search application source for any retired class prefix. For example:

```sh
rg -n --pcre2 '(?<![A-Za-z0-9_-])radius(?:-(?:tl|tr|br|bl|ss|se|es|ee|t|r|b|l|s|e|u|n))?:(?![\s{])' src
```

Run the search against every application source directory that can contain
TeaCSS candidates, not dependencies or historical migration notes. Then
confirm:

- the search reports no live retired class token;
- autocomplete proposes `rd*` and not `radius*`;
- generated selectors use escaped `rd*` class names;
- the emitted radius declarations and values are unchanged;
- components using recipe, `cn`, `@apply`, shortcuts, or suffix conditions
  render as before.

## Rollback

Keep the dependency update, authored class changes, and regenerated artifacts
in the same branch or commit series. To roll back, restore all of them
together and pin a TeaCSS release that still supports the previous `radius*`
family. Restoring only the old class strings while keeping a release that
supports only `rd*` leaves those utilities unmatched.
