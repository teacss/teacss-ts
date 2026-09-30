# Implementation specs

The accepted 0.6.3 specifications below define the next implementation work.
Workspace packages are versioned at 0.6.3; this metadata change does not implement
the new features or publish npm packages. Current usage belongs in the
[v0 contract](../proposals/v00-teacss.md).

## 0.6.3 — accepted, awaiting implementation

| Spec | Status |
| --- | --- |
| [Shadow focus](v01.1-shadow-focus.md) | Accepted; opt-in focus geometry and forced-colors fallback pending. |
| [Independent overlay content](v01.2-overlay-content.md) | Accepted; content layout and native/runtime boundaries pending. |
| [Cross-framework integration](v01.3-cross-framework-integration.md) | Accepted; independent framework recipes consume shared Official CSS. Implementation tasks, compatibility checks and documentation gates pending. |

Sheet/Table extensions and consumer repository migrations are follow-up work,
not unimplemented 0.6.3 features. See the integration spec for the exact boundary.

## Completed baseline

The following specifications retain their original version and acceptance criteria.

| Spec | Status |
| --- | --- |
| [0.6.1 Standard sizing combinations](standard-sizing.md) | Implemented; six paired sizing groups and Classes coverage verified. |
| [0.6.1 Official naming and common compositions](official-commons.md) | Implemented in TeaCSS; 22 commons verified. Astrosim is outside this task. |
| [0.6.2 Root role palette selection](v0.6.2.1-role-color-schemes.md) | Implemented; html-only selection, CSS candidate lists and flat output verified. |
| [0.6.2 Spacing scaling](v0.6.2.2-spacing-variables.md) | Implemented; scaling chain and responsive boundaries verified. |
| [0.6.2 Configuration and root color integration](v0.6.2.3-integration.md) | Implemented; configuration, editor, adapters, documentation and Skills synchronized. |
| [Official numbered typography](official-typography-scales.md) | Implemented; eighteen text/heading commons with explicit scale references. |

See the [implementation and verification record](../knowledge/v0.6.2-implementation.md)
for browser matrices, CSS output measurements and repository checks. Future specs
must distinguish intended behavior from this completed baseline.
