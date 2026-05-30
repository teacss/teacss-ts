# 25 · 移除旧 recipe 模型

- **优先级**:P5 · **范围**:core · **依赖**:20 · **规模**:S · **风险**:M
- **来源**:proposal-v1 §Recipes(废弃旧模型)

## 目标

新 full-emit 路径(#20/#21)稳定后,清除旧 token 驱动 recipe 模型的死代码。

待移除 / 迁移:
- `data-recipe` extractor(`extractors/recipes.ts`)。
- recipe token 前缀与 `parseRecipeToken`。
- `parseToken` 内的 `recipeRaw` 分支。
- 旧 `StaticRecipe` / `DynamicRecipe`(`name → class string`)类型。
- `recipeSelector` 默认 `[data-recipe="..."]`(随 #21 调整或移除)。

## 验收标准

- [ ] `extractors/recipes.ts` 旧逻辑移除或退役,无残留引用。
- [ ] `parseRecipeToken` / recipe token 前缀删除。
- [ ] `parseToken` 不再有 `recipeRaw` 分支。
- [ ] 旧 `StaticRecipe`/`DynamicRecipe`/`UserRecipes`(扁平形)类型删除。
- [ ] 全仓 `grep` 无对已删符号的引用;`bun test` 全绿。
- [ ] 相关旧测试迁移到新 recipe 行为(#20/#21)。
