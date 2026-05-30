# 08 · 断点(mobile-first)

- **优先级**:P1 · **范围**:preset-standard(`theme/breakpoint.ts` 已有断点值)· **依赖**:02(软依赖 #15 theme schema)· **规模**:S–M · **风险**:L
- **来源**:proposal-v0 §结构规则 3(断点)
- **主题依赖**:断点值取自 `theme.breakpoints`。preset 已内置默认值,本 feature 单测可独立跑;端到端正确性依赖 #15。

## 目标

把视口断点暴露成 `@` 条件,mobile-first;**裸 `@sm` = 视口**(与 #11 容器查询区分)。

- `@sm`…`@2xl`:`min-width ≥`
- `@max-sm`…`@max-2xl`:`max-width <`
- 区间:叠两条 `@sm@max-lg`
- 任意:`@min-[600px]` / `@max-[600px]`
- 不使用 `<` / `>`

## 验收标准

- [ ] `hidden@max-sm` → `@media (max-width: <sm>) { … }`。
- [ ] `flex@md` → `@media (min-width: <md>) { … }`。
- [ ] 区间 `block@sm@max-lg` → 两条媒体条件 AND 合成。
- [ ] `w:full@min-[600px]` → `@media (min-width: 600px)`;`@max-[600px]` 同理。
- [ ] 断点值取自 `theme.breakpoints`(改 theme 即改输出)。
- [ ] at-rule 在选择器外层(与 #02 层级一致)。
- [ ] 单测:min、max、区间、任意 min/max 共 4 类。
