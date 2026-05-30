# 19 · RecipeDefinition + defineRecipe + 归一化校验

- **优先级**:P4 · **范围**:core(`types.ts`、`config.ts`)· **依赖**:—(零破坏,低风险,可先落)· **规模**:M · **风险**:L
- **来源**:proposal-v1 §Recipes(定义、内部表示)

## 目标

把 `Recipe` 类型从「扁平 token 串(同 shortcut)」换成**结构化定义**,提供 `defineRecipe` 与归一化 / 校验(纯 config 期)。

新结构:`RecipeDefinition { name, part, variant?, compoundVariants? }`(无 `defaultVariant`),并定义 `RecipeStage = 'base'|'variant'|'compound'` 与 `NormalizedRecipeBlock`。

归一化 / 校验:
- **字符串简写 → `{ root }`**(part base、variant 取值、compound `then`)。
- **保留名 `scope`/`part`/`state` 作 variant 组名时报错**。
- variant 取值、compound `then` 的 part 必须 ∈ `part` 的 keys。

## 验收标准

- [ ] `defineRecipe({...})` 存在(identity + 类型),`ConfigBase.recipes`/`ResolvedConfig.recipes` 类型更新。
- [ ] `part: 'inline-flex …'`(单 part)归一为 `{ root: 'inline-flex …' }`。
- [ ] variant 取值字符串(如 `tone.primary: 'bg:blue-06 …'`)归一为 `{ root: '…' }`。
- [ ] compound `then: 'gap:1.5'` 归一为 `{ root: 'gap:1.5' }`。
- [ ] variant 组名为 `scope`/`part`/`state` → 抛清晰错误。
- [ ] variant 值 / `then` 引用了 `part` 中不存在的部件 → 抛清晰错误。
- [ ] 部件从 `part` 的 key 推断(无需单列)。
- [ ] 单测(`bun:test`):简写归一(3 处)、保留名报错、未知 part 报错 共 5 类。**本 feature 不产 CSS**,纯结构 + 校验。
