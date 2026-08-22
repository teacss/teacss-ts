# Integration Authors

Use `@teacss/classes` only when building a custom integration or merger.
Normal applications should import `cn` and `recipe` from `teacss`.

## Bind One Reciper

`@teacss/classes` exports `createReciper`, not a pre-bound reciper:

```ts
import {
  createReciper,
  createMerger,
  type Reciper,
} from "@teacss/classes";
import { pluginIcon } from "@teacss/preset-icons/merge";
import { pluginStandard } from "@teacss/preset-standard/merge";

const merge = createMerger({
  plugins: [pluginStandard, pluginIcon],
});

export const recipe = createReciper({ merge }) as Reciper;
```

- `createReciper` requires `merge`; there is no `merger` alias or default
  merger.
- `createMerger()` without plugins resolves same-prefix tokens but lacks
  vocabulary-specific cross-prefix, composite, shortcut, and icon relations.
  Add plugins for every vocabulary whose conflicts it must understand.
- `createReciper` is not exported from `teacss`.
- `Reciper` is the type-only named return contract.

## Preserve Extension Identity

The returned function owns the runtime identity used by `extend`. Export that
exact reciper beside every extendable parent. Recreating a reciper from the
same merger is not equivalent.

Libraries using the official `recipe` from `teacss` should peer-depend on and
externalize `teacss`. A custom integration should peer-depend on
`@teacss/classes`, export its exact reciper, and ensure consumers deduplicate
the package that owns that reciper. A duplicate integration instance can break
extension even when types and merge behavior look identical.

`VariantProps` extraction is type-level and does not require runtime identity;
only `extend` does.

## Related Low-Level APIs

Custom CSS adapters can reuse the directive primitives:

```ts
import {
  type ApplyHost,
  formatMissingApplyTokens,
  missingApplyTokens,
  prepareApplyUtilities,
  renderStandaloneApplyUtility,
  resolveApplyTokens,
  resolveCssFunction,
  resolveScreenQuery,
} from "@teacss/directives/core";
import type { TeacssGenerator } from "@teacss/core";
```

`resolveApplyTokens` takes token names that are already expanded, so the adapter
owns the two steps before it. Turn the directive's body text into names with
`splitClassTokens(expandVariantGroup(expandClassGroups(body)))` — all three from
`@teacss/core` — or `{a;b}@cond` group syntax resolves to nothing. Resolve
`theme()` in the same body first, with
`transformThemeFn(body, generator.config.theme, throwOnMissing)` from
`@teacss/rule-helpers`: the declaration-level walker cannot reach inside a
utility that `@apply` is about to remove.

The minimal `@apply` flow is asynchronous and must branch on the prepared
utility kind:

```ts
async function compileApply(
  classNames: string[],
  generator: TeacssGenerator,
  host: ApplyHost,
) {
  const resolved = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(resolved);
  if (missing.length) throw new Error(formatMissingApplyTokens(missing));

  return prepareApplyUtilities(resolved, generator.parentOrders).map(
    (utility) =>
      utility.kind === "inline"
        ? utility.body
        : renderStandaloneApplyUtility(host, utility),
  );
}
```

`inline` bodies can be inserted into the host declaration block.
`standalone` utilities carry a selector or parent condition and must be
rendered with the parsed host selector information in `ApplyHost`.

`resolveCssFunction(generator, node, readSourceRange, throwOnMissing)` resolves
one CSS-tree `FunctionNode` for `theme()` or `icon()` without mutating source.
`readSourceRange(start, end)` must return the original source slice for those
offsets. The final boolean defaults to `true`; pass `false` to receive
`undefined` for a missing value instead of throwing. When the result is
`undefined`, the adapter must leave the original function source unchanged:

```ts
import type { FunctionNode } from "css-tree";

async function resolveFunction(
  generator: TeacssGenerator,
  node: FunctionNode,
  source: string,
) {
  return await resolveCssFunction(
    generator,
    node,
    (start, end) => source.slice(start, end),
    true,
  );
}
```

- `resolveScreenQuery(name, theme)` returns the media condition for `md`,
  `lt-md`, or `at-md`-style breakpoint names.

An adapter that emits its own sheet from parsed utilities should order parent
blocks with `compareParentAtRules(generator.parentOrders, a, b)` from
`@teacss/core` rather than restating the rule, so its cascade matches
`generate()` exactly.

Node-based adapters can reuse source aggregation:

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

`DEFAULT_SOURCE_IGNORE` excludes dependency and common build-output
directories during implicit source discovery. Do not apply it to explicit
`@source` globs; those are authoritative unless the application or adapter
supplies its own ignore patterns. `readSourceFile()` treats a file that
disappeared during a watch cycle as empty and rethrows other read errors.
`generateSources(generator, files, sources, options?)` runs the generator's
extractors per indexed file, unions the tokens, then generates once. For indexed
inputs, keep `files[index]` aligned with `sources[index]`.

These APIs are for adapter authors. Application code should separately install
the matching scoped `@teacss/*` adapter and its host, then import the adapter
directly.
