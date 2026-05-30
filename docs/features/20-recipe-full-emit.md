# 20 · Recipe config-driven full-emit 发射路径

- **优先级**:P4 · **范围**:core(generator)· **依赖**:19,02 · **规模**:L · **风险**:**H(第二闸门)**
- **来源**:proposal-v1 §Recipes(职责边界、内部表示)

## 目标

Recipe 改为 **config-driven full-emit**:配置里定义了 recipe 就完整生成其 `part`/`variant`/`compoundVariants` 的 CSS,**不依赖源码扫描**。

实现:仿 preflights,在 `generate()` 内遍历 `config.recipes` → 展开成 `NormalizedRecipeBlock[]`(recipe × part × stage × attrs)→ 逐 block 跑 token→entries→CSS → 塞进 recipes 层。**这条路径与 `tokens` 集合无关**。

组合有界(不做笛卡尔爆炸):
- base:每 part 一条。
- variant:每 (组, 值, part) 一条。
- compound:只发数组里显式列出的。

**设计决策:不提供「按 `data-scope` 出现裁剪」开关。** React 中 variant 多为动态 props(`<Button size={size} />`),静态扫不到,裁剪意义不大;且会引入一个仅服务于裁剪的 `data-scope` extractor,违背 v1「config-driven、不依赖源码扫描」的定位。已定义的 recipe 一律全量输出。

## 验收标准

- [ ] 定义一个 button recipe,**不在任何源码引用**,`generate('')` 仍输出其全部 CSS(full-emit)。
- [ ] base 段:`root`/`icon`/`label` 各产出一组规则。
- [ ] variant 段:`size.sm/md`、`tone.primary/neutral` 各按 (组,值,part) 产出。
- [ ] compound 段:仅 `{when:{size:'sm',tone:'primary'}}` 这一条产出,无组合爆炸。
- [ ] part token 内的 `@cond`(`bg:blue-07@hover`)正确进入产出(走 #02 管线)。
- [ ] 多 part recipe(tabs)、单 part recipe(badge)均正确。
- [ ] 输出落在 recipes 层(-5)。
- [ ] 最小用例:单 part 单 variant 的 button 先跑通,再扩到多 part + compound 快照。
