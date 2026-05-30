# 06 · 关系 / 属性 / 方向 / 媒体特性

- **优先级**:P1 · **范围**:preset-standard · **依赖**:02 · **规模**:M · **风险**:L
- **来源**:proposal-v0 §条件词汇(关系/属性/方向/媒体·特性)

## 目标

接入跨元素关系、属性条件、书写方向、媒体特性这几类具名条件。

- 关系:`@group-hover @group-hover/card @peer-checked @group-has-[…] @in-focus`
- 属性:`@aria-checked @aria-[…] @data-active @data-[size=large]`
- 方向:`@rtl @ltr`
- 媒体特性:`@dark @light @motion-reduce @contrast-more @forced-colors @portrait @print @starting`

## 验收标准

- [ ] `c:red@group-hover` → `.group:hover .…{…}`(父态驱动子)。
- [ ] 命名 group:`@group-hover/card` → `.group\/card:hover .…`。
- [ ] `@peer-checked` → `.peer:checked ~ .…`。
- [ ] `@data-[size=large]` → `…[data-size="large"]`;`@data-active` → `…[data-active]`。
- [ ] `@aria-[expanded=true]` → `…[aria-expanded="true"]`。
- [ ] `@dark` 按模式触发策略产出:`modeTrigger='media'` → `@media (prefers-color-scheme: dark)`(本 feature 可独立验证);`modeTrigger='class'` → `.dark`(**软依赖 #16**,与之保持一致)。
- [ ] `@rtl`/`@ltr` → `[dir="rtl"]`/`[dir="ltr"]`。
- [ ] 每个子类(关系/属性/方向/媒体)至少 1 个快照用例。
