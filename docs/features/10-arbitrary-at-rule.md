# 10 · 任意 at-rule `@media(...)` / `@supports(...)`

- **优先级**:P1 · **范围**:preset-standard · **依赖**:02,03 · **规模**:S · **风险**:L
- **来源**:proposal-v0 §结构规则 3(任意 at-rule)、§条件词汇

## 目标

`@media(...)` / `@supports(...)`,括号内原文查询透传,读起来即 CSS。

## 验收标准

- [ ] `flex@media(min-width:600px)` → `@media (min-width:600px) { … }`(括号内原文)。
- [ ] `grid@supports(display:grid)` → `@supports (display:grid) { … }`。
- [ ] 括号内按 #03 原文区处理,内部 `:` 不被误切。
- [ ] at-rule 落在选择器外层,与具名断点(#08)行为一致。
- [ ] 与其它条件叠加(如 `flex@media(...)@hover`)层级正确。
- [ ] 单测:media、supports、与选择器条件叠加 共 3 类。
