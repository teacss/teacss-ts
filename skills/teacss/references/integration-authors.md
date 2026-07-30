# Integration Authors

Use `@teacss/classes` only when building a custom integration or merger.
Normal applications should import `cn` and `dr` from `teacss`.

## Bind One Definer

`@teacss/classes` exports `createDefiner`, not a pre-bound definer:

```ts
import {
  createDefiner,
  createMerger,
  type RecipeDefiner,
} from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

const merge = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

export const dr = createDefiner({ merge }) as RecipeDefiner;
```

- `createDefiner` requires `merge`; there is no `merger` alias or default
  merger.
- `createMerger()` without plugins resolves same-prefix tokens but lacks
  vocabulary-specific cross-prefix, composite, shortcut, and icon relations.
  Add plugins for every vocabulary whose conflicts it must understand.
- `createDefiner` is not exported from `teacss`.
- `RecipeDefiner` is the type-only named return contract.

## Preserve Extension Identity

The returned function owns the runtime identity used by `extend`. Export that
exact definer beside every extendable parent. Recreating a definer from the
same merger is not equivalent.

Libraries using the official `dr` from `teacss` should peer-depend on and
externalize `teacss`. A custom integration should peer-depend on
`@teacss/classes`, export its exact definer, and ensure consumers deduplicate
the package that owns that definer. A duplicate integration instance can break
extension even when types and merge behavior look identical.

`VariantProps` extraction is type-level and does not require runtime identity;
only `extend` does.

## Related Low-Level APIs

Custom CSS adapters can reuse directive behavior from
`@teacss/directives/core`. Node integrations can reuse source aggregation from
`@teacss/runtime/source-generation`. Application code should use the matching
`teacss/*` integration instead.
