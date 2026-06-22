# Plan — v00.03 调整部分留短前缀(三组)

Source spec: [`docs/specs/v00.03-adjust-short-prefixes.md`](../specs/v00.03-adjust-short-prefixes.md) (Accepted).
实现:① `overscroll`→`overscroll-behavior`;② `size`→`square`;③ `border-image-repeat`→`border-repeat`。原逻辑方向三字母 → 完整名 **已取消**。

落地方式遵循 spec Handoff:**按前缀族分批**,每族 RED → GREEN → 全量测试 → tsc → 迁移文档 → 一次提交。

约束:旧前缀重命名后自动不再匹配(产出为空)——无需删别名;每条仍**显式测试**旧→空、新→产出。不改其他前缀。

---

## Task 1 — `overscroll` → `overscroll-behavior`(+`-x`/`-y`)

**改动**
- `packages-presets/preset-standard/src/rules/scroll.ts`
  - 三条 `makeStaticRules("overscroll"/"overscroll-x"/"overscroll-y", …)` 的前缀改为 `overscroll-behavior`/`overscroll-behavior-x`/`overscroll-behavior-y`(property 已与前缀同名,精简 `{ property }` 选项)。
  - 三条动态 fallback 正则 `/^overscroll(-x|-y)?:(.+)$/` 前缀同改;autocomplete 字符串同改。
- `scroll.test.ts`:把现有 `overscroll*` 用例改写到新前缀;逐条加 `overscroll:contain`/`overscroll-x:*`/`overscroll-y:*` → `""` 的旧前缀守卫。
- 迁移:`stories/_vocab/categories.ts`(scroll 组 `overscroll*` 前缀)、`stories/scroll/ScrollDemo.tsx`、`stories/scroll/scroll.stories.tsx`(页名)、`docs/knowledge/vocabulary.md`、`vocabulary-coverage.md`、`tailwind-to-teacss.md`;`bun run gen:vocab` 重生 `tables.generated.json`。

**验收**:`overscroll:*`/`-x`/`-y` 无产出;`overscroll-behavior:*`/`-x`/`-y` 产出对应 `overscroll-behavior*`;全量 `bun test` 绿;`tsc` 干净;vocab gallery 守卫绿。

## Task 2 — `size`/`min-size`/`max-size` → `square`/`min-square`/`max-square`

**改动**
- `packages-presets/preset-standard/src/rules/sizing.ts`
  - 正则 `/^(?:(min|max)-)?size:(.+)$/` → `…square:…`;autocomplete 与文档注释 `size`→`square`(行为不变:仍 width+height,`max-square:none` 仍允许 `none`)。
- `sizing.test.ts`:现有 `size:`/`min-size:`/`max-size:` 用例改写到 `square:`/`min-square:`/`max-square:`;逐条加旧前缀 `size:24` 等 → `""` 守卫。
- 迁移:`stories/_vocab/categories.ts`(sizing 组 `size`/`min-size`/`max-size` property + 前缀)、`stories/sizing/SizingDemo.tsx`、`stories/sizing/sizing.stories.tsx`(页名)、`docs/knowledge/vocabulary.md`、`vocabulary-coverage.md`、`tailwind-to-teacss.md`、`usage.md`(recipe 示例 `icon: "size:4"` → `square:4`);`bun run gen:vocab` 重生。
- 注意:`$size:`、`bg-size:`、`mask-size:`、`font-size:` 等**不在范围**,勿动。

**验收**:`size:`/`min-size:`/`max-size:` 无产出;`square:`/`min-square:`/`max-square:` 产出 width+height(及 min/max);全量 `bun test` 绿;`tsc` 干净;vocab gallery 守卫绿。

## Task 3 — `border-image-repeat` → `border-repeat`

**改动**
- `packages-presets/preset-standard/src/rules/borders.ts`
  - `makeStaticRules("border-image-repeat", …)` 与动态 fallback `/^border-image-repeat:(.+)$/` 的前缀改为 `border-repeat`(property 仍是 `border-image-repeat`,显式 `{ property: "border-image-repeat" }`);autocomplete 同改。
  - 其余 `border-image-source`/`-slice`/`-width`/`-outset`/`border-image:` 简写**不动**。
- `borders.test.ts`:`border-image-repeat:` 用例改写到 `border-repeat:`;加 `border-image-repeat:stretch` 等 → `""` 旧前缀守卫。
- 迁移:`stories/_vocab/categories.ts`(borders 组:property `border-image-repeat`→`border-repeat`,prefix 同改)、`stories/borders/borders.stories.tsx`(页名)、`docs/knowledge/vocabulary.md`、`vocabulary-coverage.md`;`bun run gen:vocab` 重生。

**验收**:`border-image-repeat:*` 无产出;`border-repeat:*` 产出 `border-image-repeat: …`;全量 `bun test` 绿;`tsc` 干净;vocab gallery 守卫绿。

## Task 4 — 收尾:更新 spec 状态 + 现状记录

- 把 spec v00.03 状态从 Accepted(待实现)更新为 Implemented(或在 index 标注已实现),并按现有惯例把"现状"并入 `docs/proposals/v00-teacss.md`(参照 v00.01/v00.02 的处理:已实现 spec 转为现状记录)。
- 不改 release 默认。

**验收**:文档自洽,链接有效;`bun test` / `tsc` / `bun run build` 全绿。
