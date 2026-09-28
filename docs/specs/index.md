# Implementation specs

No unimplemented TeaCSS specs remain in this directory. The following completed,
unreleased specifications retain their acceptance criteria; current usage belongs
in the [v0 contract](../proposals/v00-teacss.md). Workspace packages are versioned at 0.6.2; npm publication is a separate release step.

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
