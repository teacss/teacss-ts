# Integration Authors

Use `@teacss/classes` for custom integrations or mergers; applications use
`cn` and `recipe` from `teacss`.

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

`extend` requires the exact reciper instance; export it beside extendable
parents. Recreating it from the same merger breaks identity. `VariantProps`
is type-only and has no identity requirement.

Libraries using official `recipe` should peer-depend on and externalize `teacss`.
Custom integrations should peer-depend on `@teacss/classes` and deduplicate
the package owning their reciper; duplicate instances break extension.

## Rule ownership

Ordinary rules require `parseClassToken(token).keyword === false`: a top-level
colon, not full CSS validation. Static bare registrations throw `TypeError`;
dynamic handlers cannot consume bare input. Use `shortcuts` for bare output,
including CSS-object handlers. Layer and `internal` metadata grant no exception.

`makeStaticRules` / `makeGlobalRules` accept prefix strings/arrays and nonempty
values, emitting `prefix:value`. `false`, `bareExclude`, and empty values throw.
Prefixes count toward validation: `red` with `prefix: "color:"` is valid;
`prefix: "x-"` cannot make a bare rule valid.

## Related Low-Level APIs

`configResolved` awaits preset hooks in order, then the user hook. Failures
abort; rule indexes rebuild after success.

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
  filename?: string,
) {
  const resolved = await resolveApplyTokens(classNames, generator);
  const missing = missingApplyTokens(resolved);
  if (missing.length) throw new Error(formatMissingApplyTokens(missing));

  return prepareApplyUtilities(resolved, generator.parentOrders).map(
    (utility) =>
      utility.kind === "inline"
        ? utility.body
        : utility.kind === "top-level"
          ? utility.body
          : renderStandaloneApplyUtility(host, utility, filename),
  );
}
```

`inline` bodies can be inserted into the host declaration block.
`standalone` utilities carry a selector or parent condition and must be
rendered with the parsed host selector information in `ApplyHost`. Pass the
CSS filename so fixed dependency selectors and mode scope boundaries stay global in CSS Modules
while the application host class remains local. `top-level` bodies belong outside
the host. Use `generateApplyPreflights(generator, generated, filename)` from the
same entry to carry on-demand variable dependencies with `@apply` output.

`resolveCssFunction(generator, node, readSourceRange, throwOnMissing)` resolves
one CSS-tree `FunctionNode` for `theme()` or `icon()` without mutating source.
`readSourceRange(start, end)` must return the original source slice for those
offsets. The final boolean defaults to `true`; pass `false` to receive
`undefined` for a missing value instead of throwing. When the result is
`undefined`, the adapter must leave the original function source unchanged:

```ts
await resolveCssFunction(generator, node, (start, end) => source.slice(start, end), true);
```

- `resolveScreenQuery(name, theme)` returns the media condition for `md`,
  `lt-md`, or `at-md`-style breakpoint names.

Use `compareParentAtRules(generator.parentOrders, a, b)` for CSS ordering.
Negation (even escaped `not`) and unreadable widths are nonnumeric.

Node-based adapters can reuse source aggregation:

```ts
import {
  DEFAULT_SOURCE_IGNORE,
  generateSources,
  readSourceFile,
} from "@teacss/runtime/source-generation";
```

`DEFAULT_SOURCE_IGNORE` excludes dependency/build outputs for implicit discovery.
Explicit `@source` globs remain authoritative unless the application supplies
ignore patterns. `readSourceFile()` returns empty for files deleted during a
watch cycle and rethrows other errors.

`generateSources(generator, files, sources, options?)` extracts each file,
unions tokens, and generates once; keep `files[index]` aligned with
`sources[index]`. It re-extracts after config/extractor changes, guarding stale
warnings. For custom extraction, Core `generate()` accepts
`isInputCurrent: () => revision === captured`: synchronous, side-effect-free,
boolean. False rejects; refresh input before retrying. Errors propagate.
Repeated checks cannot undo completed hooks or warnings.

`applyExtractors` keeps `CountableSet` typing; the default is `Set`.
Counts survive no-ops.
For boolean `extendedInfo`, narrow `matched` with `instanceof Map`.
