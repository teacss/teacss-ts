# Active specs

This directory holds specifications for future behavior. Each spec includes
requirements, examples, verification, and acceptance criteria.

| Spec | Status |
| --- | --- |
| [0.6.1 Standard sizing combinations](standard-sizing.md) — physical and logical preferred/minimum/maximum axis pairs, with static/dynamic values and cumulative coverage in Classes. | Pending implementation for 0.6.1. |
| [0.6.1 Official naming and common compositions](official-commons.md) — family-first compositions, components/parts/dependent variants, 22 commons including complete inline modes, content inline bounds and four surface presets, text and Stat-part renames, and extraction/cascade acceptance criteria; Classes remains independent of Official. | Design refined against component and consumer usage; pending implementation for 0.6.1. |
| [0.6.2 Role color schemes](v0.6.2.1-role-color-schemes.md) — exact configuration, multi-role assignments, mode patches, focused fallback, region precedence and acceptance cases. | Reviewed specification; implementation pending. |
| [0.6.2 Spacing schemes](v0.6.2.2-spacing-schemes.md) — `data-css-spacing`, baseline scaling, final overrides, independent inheritance and reset behavior. | Reviewed specification; implementation pending. |
| [0.6.2 Configuration and region integration](v0.6.2.3-integration.md) — shared parser/adapters, dependency rebinding, on-demand generation, transactional configuration and implementation checks. | Reviewed specification; implementation pending. |

Implemented behavior belongs in the [current v0 contract](../proposals/v00-teacss.md);
completed specs remain in Git history.
