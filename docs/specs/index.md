# Implementation specs

The 0.6.3 specifications below are implemented and verified in TeaCSS.
TeaCSS 0.6.7 is published to npm and VS Code Marketplace. Workspace packages
are versioned at 0.6.8; its npm publication is separate. The
[0.6.3 to 0.6.7 migration](../guides/upgrading-to-0-6.md#从-063-升级到-067)
covers the appearance attribute rename and ink/gray role defaults. Current usage belongs in the
[v0 contract](../proposals/v00-teacss.md).

## Documentation website

| Spec | Status |
| --- | --- |
| [Storybook documentation website](storybook-documentation-site.md) | Done; four content templates, native navigation, responsive layouts and globals verified. |

## 0.6.8 — release prepared

| Spec | Status |
| --- | --- |
| [Standard on-demand preflight default](standard-preflight-on-demand-default.md) | Implemented and versioned for 0.6.8; npm and Marketplace publication pending. |

## 0.6.7 — completed

| Spec | Status |
| --- | --- |
| [Official background patterns](v02.1-background-pattern-geometry.md) | Done; TeaCSS 0.6.7 published, Storybook verified, and Aster source merged after real TeaCSS npm/Bun consumer acceptance. A new Teasim package release remains separate. |

Track task dependencies and execution in the [background patterns plan](../plans/official-background-patterns.md).

## 0.6.3 — completed

| Spec | Status |
| --- | --- |
| [Shadow focus](v01.1-shadow-focus.md) | Done; independent opt-in modes and system outline fallback verified. |
| [Independent overlay content](v01.2-overlay-content.md) | Done; four declarations, single padding ownership and native/runtime boundaries verified. |
| [Cross-framework integration](v01.3-cross-framework-integration.md) | Done; independent DOM samples consume shared CSS, with no common recipe. Compatibility, browser, documentation and release gates verified. |
| [Official numbered typography merging](official-typography-scales.md#classes-grouping) | Done; eighteen existing Official names share one fixed group in `cn` and recipes, with independent atomic overrides. |

See the [0.6.3 implementation record](../knowledge/v0.6.3-implementation.md) for measured
CSS, parser performance and browser/release evidence.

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
