# 16 · 模式系统(Master 式)

- **优先级**:P2 · **范围**:preset-standard(preflight,`theme.ts`)· **依赖**:14,15 · **规模**:M–L · **风险**:M
- **来源**:proposal-v0 §主题 / Theme(模式)

## 目标

`theme.colors` 是默认模式色板;`modes` 只声明非默认模式覆盖,编译成 CSS 变量级联。

- `modes`:非默认模式颜色覆盖(如 `dark`,同样带 `01`–`12`)。
- `modeTrigger`:`'media' | 'class'`。
- `defaultMode`:默认模式 = `theme.colors`,不必在 `modes` 重复。
- 编译成 `:root` + `@media (prefers-color-scheme)` / `.类名` 覆盖对应 CSS 变量。

## 验收标准

- [ ] `defaultMode` 的色板编译进 `:root`。
- [ ] `modes.dark` 覆盖编译进 `@media (prefers-color-scheme: dark)`(当 `modeTrigger='media'`)。
- [ ] `modeTrigger='class'` 时改为 `.dark { … }` 覆盖。
- [ ] `bg:red-06`(#13)、`$var`(#14)、`@dark`(#06)随模式自动切换。
- [ ] 默认模式无需在 `modes` 重复声明。
- [ ] 单测:media 触发、class 触发、变量级联随模式切换 共 3 类。
