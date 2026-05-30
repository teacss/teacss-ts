# 05 · 伪类 / 伪元素全集

- **优先级**:P1 · **范围**:preset-standard(`variants/`)· **依赖**:02 · **规模**:M · **风险**:L
- **来源**:proposal-v0 §条件词汇(伪类·交互/结构/表单、伪元素、状态)

## 目标

把 `@` 后的具名伪类、`@::` 伪元素接到真实 CSS,沿用 Tailwind 变体名。

- 交互:`@hover @focus @focus-visible @active @visited @target`
- 结构:`@first @last @only @odd @even @first-of-type @empty @nth-[2n+1]`
- 表单:`@checked @disabled @enabled @required @valid @invalid @in-range @read-only`
- 状态:`@open @inert`
- 伪元素:`@::before @::after @::placeholder @::selection @::marker`

## 验收标准

- [ ] `c:red@hover` → `…:hover { color:red }`。
- [ ] `bg:gray@disabled`、`bg:blue@checked` 等表单伪类正确产出。
- [ ] `@nth-[2n+1]` 接受任意值参数 → `:nth-child(2n+1)`。
- [ ] `content:[""]@::after` → `…::after { content:"" }`(伪元素)。
- [ ] `@first`/`@last`/`@odd`/`@even` 映射到正确的 `:first-child` 等。
- [ ] 与 #02 叠加:`c:red@::after@hover` 顺序与归一正确。
- [ ] 每类至少 1 个快照用例(交互/结构/表单/伪元素/状态)。
