# 11 · 容器查询 `@container-*`

- **优先级**:P1 · **范围**:preset-standard(`theme.containers`)· **依赖**:02,08(软依赖 #15 theme schema)· **规模**:M · **风险**:M
- **来源**:proposal-v0 §结构规则 3(容器查询)、§条件词汇(与 Tailwind 差异)
- **主题依赖**:容器尺度取自 `theme.containers`,与 `theme.breakpoints` 独立。preset 内置默认值,端到端正确性依赖 #15。

## 目标

`container-` 前缀表容器查询,与视口断点(#08 裸 `@sm`)明确区分。

- `@container-sm`、`@container-max-sm`
- `@container-min-[475px]`
- 命名容器 `@container-sm/sidebar`

## 验收标准

- [ ] `flex@container-sm` → `@container (min-width: <container-sm>) { … }`。
- [ ] `@container-max-sm` → `@container (max-width: …)`。
- [ ] `@container-min-[475px]` → `@container (min-width: 475px)`。
- [ ] 命名容器 `@container-sm/sidebar` → `@container sidebar (min-width: …)`。
- [ ] 容器尺度取自 `theme.containers`(与 `theme.breakpoints` 独立)。
- [ ] 裸 `@sm`(#08)仍走视口,不被容器逻辑截获。
- [ ] 单测:min、max、任意、命名 共 4 类。
