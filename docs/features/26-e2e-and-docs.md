# 26 · 端到端测试 + 文档

- **优先级**:P5 · **范围**:all · **依赖**:全部 · **规模**:M · **风险**:L
- **来源**:proposal-v0 / proposal-v1 全文

## 目标

用端到端用例锁定 v0 + v1 的对外行为,并补齐使用文档。

覆盖维度:生成 CSS、选择器转义、层级排序、覆盖关系、recipe 三段产出。

## 验收标准

- [ ] v0 综合快照:`flex`、`p:4`、`bg:red-06/50`、`m:-4`、`bg:red@hover`、`content:[""]@>li::after`、`{bg:red;c:white}@hover`、`@container-sm` 一组输入产出锁定。
- [ ] v1 Shortcuts 快照:静态 + 动态 + 含条件 + `btn@hover`。
- [ ] v1 Recipes 快照:button(多 part + variant + compound)、badge(单 part)、tabs(多 part 跨 variant),含 `:where()` 选择器与三段顺序。
- [ ] 覆盖关系用例:utility 覆盖 recipe、shortcut/recipe/utility 层序。
- [ ] 主题/模式快照:深合并、`$reset`、`modeTrigger` media/class。
- [ ] 文档:`docs/` 增补 v0/v1 用法说明,示例与 `stories/` 对齐。
- [ ] `bun test` 全绿;`bun run build` 通过。
