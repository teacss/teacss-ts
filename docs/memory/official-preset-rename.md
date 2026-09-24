# Rename the structural preset to Official

Status: implemented

## Context

The package previously called Shortcuts contains TeaCSS's curated structural
component catalogue. The same word also names the generic `shortcuts` config
field, `@shortcut` directive and CSS layer, which made package identity and
engine terminology easy to confuse.

## Decision

Rename only the official preset identity:

| Previous | Replacement |
| --- | --- |
| `@teacss/preset-shortcuts` | `@teacss/preset-official` |
| `teacss/preset-shortcuts` | `teacss/preset-official` |
| `presetShortcuts()` | `presetOfficial()` |
| `@preset "shortcuts"` | `@preset "official"` |
| Storybook `shortcuts/*` | Storybook `official/*` |

Component class names and emitted declarations do not change. The generic
`shortcuts` configuration property, `@shortcut` directive, shortcut rule
types, and `shortcuts` CSS layer keep their existing names.

The repository is pre-1.0 and this requested rename is a direct contract
replacement, so no package, facade, factory or CSS-preset alias is retained.
Storybook keeps redirects from earlier `shortcuts-*` IDs so saved documentation
links continue to resolve.

## Consequences

Consumers must update package installation, imports, factory calls and CSS
entries together. The new name clearly identifies the curated TeaCSS catalogue
without renaming the underlying shortcut mechanism. Existing component markup
does not need migration unless it embeds a Storybook URL.

## Alternatives considered

- Keep the old name: rejected because it preserves the ambiguity between one
  official preset and the general shortcut mechanism.
- Retain compatibility aliases: rejected for this pre-1.0 direct rename because
  aliases would leave two public names for the same catalogue.
- Rename the generic shortcut mechanism too: rejected because it is a separate,
  established TeaCSS contract and outside the package rename.
