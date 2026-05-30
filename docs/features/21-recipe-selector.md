# 21 · Recipe 选择器(`:where` + data-attr)

- **优先级**:P4 · **范围**:core(generator)· **依赖**:20,02 · **规模**:M · **风险**:M
- **来源**:proposal-v1 §Recipes(CSS 产出:selector 与排序、消费契约)

## 目标

每个 block 编译成**三段 selector** = `data-scope` + `data-part` + `data-*`,全裹 `:where()`(特异性归 0)。

```css
:where([data-scope="button"][data-part="root"]) { … }                          /* base */
:where([data-scope="button"][data-part="root"][data-size="md"]) { … }          /* variant */
:where([data-scope="button"][data-part="root"][data-size="sm"][data-tone="primary"]) { … }  /* compound */
```

- variant 组名编译成 `data-<name>`。
- part token 的 `@cond` 经 `applyVariants(outputSelector)` 在 `:where(...)` 上叠加(机制已存在,复用)。

**设计决策:保留并升级 `recipeSelector` 钩子。** 不把选择器契约写死在 core,而是把默认实现做成「内置但可覆盖」的钩子,让使用者能改属性命名 / 包裹方式。

- 旧签名(`types.ts`):`RecipeSelector = (selector: string, ctx) => string`,默认 `[data-recipe="..."]`。
- **新签名**:`RecipeSelector = (block: { scope: string; part: string; attrs: Record<string, string> }, ctx) => string`。
- **默认实现**:产出 `:where([data-scope="<scope>"][data-part="<part>"]<…[data-<k>="<v>"]>)`(即本 feature 描述的三段选择器 + `:where()` 包裹)。
- 用户覆盖时自负其责:若不裹 `:where()` 或改用 class,#23 的覆盖契约(特异性 0)不再保证,文档需提示。

## 验收标准

- [ ] base → `:where([data-scope="button"][data-part="root"])`。
- [ ] variant → 追加单个 `[data-size="md"]`。
- [ ] compound → 追加多个 `[data-size="sm"][data-tone="primary"]`(全部命中才生效)。
- [ ] 选择器整体裹 `:where()`,特异性为 0。
- [ ] part token state(`@hover`/`@data-[state=open]`)落到 `:where([data-scope][data-part][data-state=open])`,即在同族选择器上追加(走 #02,不另造)。
- [ ] 跨部件逃生口:token 内 `@[…]` 引用兄弟 `[data-part=…][data-state=…]` 可表达(#09)。
- [ ] `RecipeSelector` 升级为新签名 `({ scope, part, attrs }, ctx) => string`;`types.ts` 类型更新。
- [ ] 默认 `recipeSelector` 产出本 feature 的三段 `:where(...)` 选择器(内置但可覆盖)。
- [ ] 自定义 `recipeSelector` 能改写属性命名 / 包裹方式,并实际生效于产出。
- [ ] 旧默认 `[data-recipe="..."]` 移除(随 #25)。
- [ ] 单测:base/variant/compound 三段选择器 + state 追加 + 自定义钩子覆盖 共 5 类快照。
