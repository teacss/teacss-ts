# 07 · NOT 前缀 `@!x`

- **优先级**:P1 · **范围**:preset-standard / core(解析)· **依赖**:02 · **规模**:S · **风险**:L
- **来源**:proposal-v0 §条件词汇(与 Tailwind 差异)、§符号职责

## 目标

否定用 `@` 后的前缀 `!`(对齐位置区分:value 后 `!`=important,`@` 后 `!`=NOT),不另造 `not-*`。

## 验收标准

- [ ] `bg:gray@!disabled` → `…:not(:disabled){…}`。
- [ ] `@!hover`、`@!checked` 等任意具名条件均可被 `!` 否定。
- [ ] 与 important 不冲突:`bg:red!@!disabled` 同时正确识别(value 后 `!`=important,`@!`=NOT)。
- [ ] `@!` 与其它条件叠加顺序正确(走 #02 归一)。
- [ ] 单测:基本否定、否定+important 共存、否定+其它条件叠加 共 3 类。
