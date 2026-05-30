# 24 · 分组 `{decl;decl}@cond`

- **优先级**:P5 · **范围**:core(`utils/variant-group`)· **依赖**:01,02 · **规模**:S–M · **风险**:M
- **来源**:proposal-v0 §结构规则 5、§符号职责

## 目标

`{ }` 局部 DRY,**纯展开**,自身不产 CSS。

- `{}` 内多条声明用 `;` 分隔,每条是 `property:value[!]`。
- `}` 之后的 `@cond` **分配给组内每条声明**。
- 生成前展开成单声明原子类。

例:`{bg:red;c:white;p:4}@hover` = `bg:red@hover c:white@hover p:4@hover`。

> 与 Shortcut(#18)区别:`{}` 内联、无名、展开成原子类;Shortcut 命名 class、合并样式。

## 验收标准

- [ ] `{bg:red;c:white;p:4}` 展开为三个独立原子类,`{}` 自身不产 CSS。
- [ ] `{bg:red;c:white}@hover` → 每条都挂 `@hover`(分配到每条,而非整体)。
- [ ] `;` 分隔正确,空白容错。
- [ ] 与 #02 协作:`}` 后多个 `@cond` 全部分配到每条。
- [ ] 与现有 `variant-group` 实现兼容 / 复用。
- [ ] 单测:基本展开、`@cond` 分配、多条件分配 共 3 类。
