# TeaCSS Features

把 v0(原子工具语言,`../proposals/proposal-v0.md`)与 v1(Shortcuts / Recipes,`../proposals/proposal-v1.md`)的目标拆成独立、可验收的 feature。

每个文件含:**目标**、**范围 / 依赖**、**验收标准**(尽量可测,跑 `bun test`)。

> 约定:语法用冒号不用连字符(`p:4`、`bg:red`);条件用 `@`(`bg:red@hover`)。测试用 `bun:test`。

## 优先级与依赖

关键路径:**#2 `@` 条件轴**是脊柱,**#20 Recipe full-emit**是最大净新增——两个高风险闸门。低依赖项(#15 / #17 / #18 / #19)可并行早做。

> 依赖列里 `~N` 表示**软依赖**:该 feature 的单测可独立跑通(preset 内置默认 theme),但**端到端正确性**(CSS 变量 resolve、断点/容器/spacing 取值)依赖 #N。#08/#11/#12/#13 软依赖 #15;#06 的 `@dark` class-trigger 软依赖 #16。

| # | Feature | 优先级 | 范围 | 依赖 | 规模 | 风险 |
| --- | --- | --- | --- | --- | --- | --- |
| 01 | [Token 解析骨架](./01-token-parsing.md) | P0 | core | — | M | M |
| 02 | [`@` 条件轴解析](./02-at-condition-axis.md) | P0 | core | 01 | L | **H** |
| 03 | [原文区语义](./03-literal-regions.md) | P0 | core | 01 | S–M | M |
| 04 | [选择器转义扩展](./04-selector-escaping.md) | P0 | core | 01,02 | S | L |
| 05 | [伪类/伪元素全集](./05-pseudo.md) | P1 | preset | 02 | M | L |
| 06 | [关系/属性/方向/媒体特性](./06-relational-attr-media.md) | P1 | preset | 02 | M | L |
| 07 | [NOT 前缀 `@!x`](./07-not-prefix.md) | P1 | preset/core | 02 | S | L |
| 08 | [断点](./08-breakpoints.md) | P1 | preset | 02 (~15) | S–M | L |
| 09 | [任意选择器 `@[…]`](./09-arbitrary-selector.md) | P1 | preset | 02,03 | M | M |
| 10 | [任意 at-rule](./10-arbitrary-at-rule.md) | P1 | preset | 02,03 | S | L |
| 11 | [容器查询](./11-container-queries.md) | P1 | preset | 02,08 (~15) | M | M |
| 12 | [值规则(scale/负值)](./12-value-rules.md) | P2 | preset | 01 (~15) | S–M | L |
| 13 | [调色板与 `/`](./13-palette-and-slash.md) | P2 | preset | 01 (~15) | M | M |
| 14 | [`$` 主题变量](./14-theme-variables.md) | P2 | preset/core | 01,02 | M | M |
| 15 | [theme schema + 深合并 + `$reset`](./15-theme-schema-merge.md) | P2 | core/preset | — | M | M |
| 16 | [模式系统](./16-modes.md) | P2 | preset | 14,15 | M–L | M |
| 17 | [层级与 outputToCssLayers](./17-layers.md) | P2 | core | — | S | L |
| 18 | [Shortcuts](./18-shortcuts.md) | P3 | core | 01,02 | S | L |
| 19 | [RecipeDefinition + defineRecipe + 校验](./19-recipe-definition.md) | P4 | core | — | M | L |
| 20 | [Recipe full-emit 发射路径](./20-recipe-full-emit.md) | P4 | core | 19,02 | L | **H** |
| 21 | [Recipe 选择器(`:where` + data-attr)](./21-recipe-selector.md) | P4 | core | 20,02 | M | M |
| 22 | [Recipe 三段发射顺序](./22-recipe-stage-order.md) | P4 | core | 20 | S | L |
| 23 | [Recipe 覆盖契约确认](./23-recipe-override-contract.md) | P4 | core | 21 | S | L |
| 24 | [分组 `{decl;decl}@cond`](./24-grouping.md) | P5 | core | 01,02 | S–M | M |
| 25 | [移除旧 recipe 模型](./25-remove-legacy-recipe.md) | P5 | core | 20 | S | M |
| 26 | [端到端测试 + 文档](./26-e2e-and-docs.md) | P5 | all | 全部 | M | L |
| 27 | [颜色规则任意值归一化(缺口)](./27-arbitrary-value-in-color-rules.md) | P2 | preset | 03,13 | S | L |
| 28 | [标准 preset 词汇扩充(缺口)](./28-standard-vocabulary-expansion.md) | P2 | preset | 01,12 | L | L |
| 29 | [零依赖 recipe 编写(纯对象+glob)🟡讨论中](./29-zero-dep-recipe-authoring.md) | P4 | core+集成 | 19,20 | M | M |

> #27 / #28 是 2026-05 审查发现的**实现缺口**(非语言缺陷,见各文件)。已记录待后续统一处理。
> #29 是 recipe 编写形态的规划方向(零运行时依赖),方向已认可、细节讨论中。

## 落地节奏

1. **先打通 #02**(`@` 轴归一化)——通过后 #05–#11 是一批同构 variant,可并行快铺。
2. **并行早做**(不阻塞主线):#15、#17、#18、#19。
3. **#20 是第二闸门**:recipe 从 token 驱动翻成 config full-emit,单独一阶段 + 充分测试。
4. 两个高风险项(#02、#20)各自先写最小可验证用例跑通,再扩面。
