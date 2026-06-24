# Plan · v00.31 画廊按 CSS 模块重新分组

源 spec:[`docs/specs/v00.31-gallery-regroup.md`](../specs/v00.31-gallery-regroup.md)。目标:22 → 29 组。纯组织重排,**类名/生成 CSS/公共 API 不变**。每个任务一个 PR,逐任务过 `bun test` + `typecheck` + `gen:vocab`。

守卫(每任务必须保持绿):`vocab.test`(story 名 ↔ 数据键)、`gallery-parity`(class → CSS)、`typecheck`。

## 第一步 · Storybook 展示分组

- [ ] **T0** preview.tsx 一次性写入 29 组最终顺序(未存在的分类名无害)。
- [ ] **T1** `flexbox` → **flexbox**(+gap)/ **grid** / **alignments**:拆 categories + demo + stories。
- [ ] **T2** `layouts` → **display** / **positioning** / **layout**(含 object-*/aspect-ratio)/ **containment**;`isolation` 暂移出(T4 收入 compositing)。
- [ ] **T3** `typography`+`texts` → **typography** / **text** / **lists-and-counters**(content-visibility→containment 已在 T2)。
- [ ] **T4** 视觉区:新建 **compositing**(isolation + mix-blend-mode + opacity + background-blend-mode);`effects` 解散;`shadow`→**shadows**、`masks`→**masking**(clip-path 留 masking);backgrounds 去掉 background-blend-mode。
- [ ] **T5** 收尾重命名 + 新组:`spacings`→**spacing**、`scroll`→**scrolling**、`optimization`→**rendering**(瘦身)、`variable`→**variables**;**interactivity** 收 accent-color/caret-color/color-scheme/print-color-adjust;新建 **a11y**(screen-reader + forced-color-adjust)。
- [ ] **T6** 全量校验:`gen:vocab` 重生成;`bun test`/`typecheck` 全绿;Storybook 实测 29 组、无空页/重复 id。

## 第二步 · rules 源码分组

- [ ] **T7** `rules/flexbox.ts` → flexbox/grid/alignments(+测试 + index.ts)。
- [ ] **T8** `rules/layouts.ts` → display/positioning/layout/containment。
- [ ] **T9** `rules/typography.ts`+`texts.ts` → typography/text/lists-and-counters。
- [ ] **T10** `rules/effects.ts`/`shadow.ts`/`backgrounds.ts`/`masks.ts` → compositing/shadows/masking。
- [ ] **T11** 收尾:spacings/scroll/optimization/accessibility 等重命名;a11y 拆出;`rules/index.ts` 终态;`bun test` 生成 CSS 逐字节不变。

> 每任务验收:生成 CSS 不变(diff 仅画廊或仅 rules);无空页/重复 id;聚合无遗漏。
