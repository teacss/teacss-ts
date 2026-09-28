# Active specs

This directory holds specifications for future behavior. Each spec includes
requirements, examples, verification, and acceptance criteria.

| Spec | Status |
| --- | --- |
| [0.6.1 Standard sizing combinations](standard-sizing.md) — physical and logical preferred/minimum/maximum axis pairs, with static/dynamic values and cumulative coverage in Classes. | Pending implementation for 0.6.1. |
| [0.6.1 Official naming and common compositions](official-commons.md) — family-first compositions, components/parts/dependent variants, 22 commons including complete inline modes, content inline bounds and four surface presets, text and Stat-part renames, and extraction/cascade acceptance criteria; Classes remains independent of Official. | Design refined against component and consumer usage; pending implementation for 0.6.1. |
| [0.6.2 Root role palette selection](v0.6.2.1-role-color-schemes.md) — CSS lists as the sole candidate and emission source; roles, data-css-scheme and mode aliases apply only to html; flat base, mode-difference and role-mapping rules; color-variable overrides remain available. | Reviewed specification; implementation pending. |
| [0.6.2 Spacing scaling](v0.6.2.2-spacing-variables.md) — `--scaling` controls `--spacing`, which supplies all default distance scales; existing responsive variable rules and explicit customization. | Reviewed specification; implementation pending. |
| [0.6.2 Configuration and root color integration](v0.6.2.3-integration.md) — internal candidate transport, isolated editor diagnostics, root-only selectors, configuration recovery, package responsibilities, migration and browser acceptance. | Reviewed specification; implementation pending. |

Implemented behavior belongs in the [current v0 contract](../proposals/v00-teacss.md);
completed specs remain in Git history.
