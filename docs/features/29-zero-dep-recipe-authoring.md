# 29 · 零依赖 recipe 编写(纯对象 + glob 收集)

- **状态**:🟡 讨论中(方向已认可,细节待定;现状 `defineRecipe` 暂保留)
- **优先级**:P4 · **范围**:core(`config.ts`、`types.ts`)+ 集成层(CLI / 加载器)· **依赖**:19,20 · **规模**:M · **风险**:M
- **来源**:proposal-v1 §分发与编写形态(规划中)

## 目标

让 recipe 可**零运行时依赖**地编写,贴合「TeaCSS 是开发期工具、组件代码不 import `@teacss/*`」的定位(对齐 Tailwind)。

现状:写 recipe 必须 `import { defineRecipe } from '@teacss/core'`。即便它是 identity(0 运行时、tree-shake 后为 0),仍在组件与 core 之间建立 import 边界。本 feature 提供一条**不 import 任何 `@teacss/*`** 的编写路径。

## 方案:纯对象 + glob 收集

- **编写**:组件旁 `*.recipe.ts`,`export default` 一个纯对象(无 import):
  ```ts
  export default {
    name: 'button',
    part: { root: 'inline-flex items-center p:4 r:md', icon: 'w:4 h:4' },
    variant: { tone: { primary: 'bg:blue-06 c:slate-12', danger: 'bg:red-06' } },
  }
  ```
- **收集**:`recipes` 配置项除现有 `RecipeDefinition[]` 外,新增接受 **glob 字符串 / 字符串数组**;工具构建时扫文件、取每个 default export 作为 recipe 定义。
  ```ts
  defineConfig({ recipes: './src/**/*.recipe.ts' })
  ```
- **校验时机**:纯对象无 `defineRecipe` 的字面量类型推导 → 合法性(part 引用、保留名 `scope`/`part`/`state`、字符串简写)由 `normalizeRecipe` 在 `resolveConfig` 时校验并**抛清晰错误**(把"写码期 IDE 报错"移到"构建期报错")。
- **`name` 来源**:保留对象内 `name` 字段(**不**从文件名推导),显式且与 `data-scope="<name>"` 一一对应。
- **可选类型提示**:愿意者可 `... satisfies RecipeDefinition`(`import type`,0 运行时);但这引回类型层依赖,非纯零依赖路径,属可选增强。

## 待讨论(实现前定稿)

- glob 的解析基准目录、是否支持 `string[]`、与现有 `RecipeDefinition[]` 混用的合并顺序。
- 加载 default export 的机制(动态 import / 文件读取)落在 **core** 还是**集成层**(倾向集成层,core 只消费已解析的 `RecipeDefinition[]`,与「core 不依赖源码扫描」一致)。
- 一个文件多 recipe(`export default [a, b]`)是否允许。
- 与 #28 词汇、未来 CLI(`teacss add`)的关系。

## 验收标准(草案,待定稿后细化)

- [ ] `recipes` 接受 glob 字符串;扫到的 `*.recipe.ts` default export 被当作 recipe 全量发射(同 #20)。
- [ ] 组件目录可**零 `@teacss/*` import** 编写 recipe + 组件,产出 CSS 正确。
- [ ] 非法纯对象(未知 part / 保留名 / 缺 `name`)在构建期抛清晰错误(复用 #19 校验)。
- [ ] 现状路径(`defineRecipe` + `RecipeDefinition[]`)保持可用,不破坏。
- [ ] glob 收集与显式数组可共存、合并顺序明确。
