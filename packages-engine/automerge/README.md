# @teacss/automerge

The class-name **merge algorithm** for TeaCSS — `clsx`-style join + semantic conflict resolution (later token wins when it sets the same property under the same conditions). Pure algorithm; the conflict table comes from the caller (a preset). Sole dependency is `@teacss/core`; **zero third-party deps**.

```ts
import { createMerger } from "@teacss/automerge";
import { conflicts } from "@teacss/preset-standard/conflicts";

const cn = createMerger({ conflicts });
cn("p:4", "px:8");   // "p:4 px:8"  ← asymmetric-precise overlap
cn("flex", "hidden"); // "hidden"
```

Most apps don't call this directly — they import the pre-bound `cn` from their preset (`@teacss/preset-standard/merge`).

## Why it's small

TeaCSS's prefix↔property **bijection** means the prefix *is* the conflict group for every `property:value` token — no hand-maintained conflict map. Only bare keywords (`flex`→display) and shorthand/longhand overlaps (`p` vs `px`) need a tiny **O(1)** table, which the preset supplies. Overlap resolution defaults to asymmetric-precise (a token is dropped only when a *later* token's longhand set ⊇ its own).

## API

### `createMerger(options?): Merger`

- `conflicts?: ConflictMeta` — the preset's `{ keywords, overlaps }` table. Absent → structural merge (same prefix / same keyword) only, via bijection.
- `overlap?: "precise" | "symmetric"` — overlap coverage rule (default `"precise"`).
- `plugins?: MergerPlugin[]` — `tokens` / `group` hooks.
- `cache?: { max?: number } | false` — LRU bound (default 1500).

Returns a callable that accepts `clsx`-style inputs (strings, numbers, arrays, `{cls: truthy}` dicts, falsy) and the tagged-template form. Output preserves input order (the surviving token stays at its position); `cn` does not reorder.

## License

MIT © Billgo.
