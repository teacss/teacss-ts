# 14 · `$` 主题变量

- **优先级**:P2 · **范围**:preset-standard(rules);属性侧定义可能需 core 放行 `--x` 作 property · **依赖**:01,02 · **规模**:M · **风险**:M
- **来源**:proposal-v0 §值 5、§符号职责(`$`)

## 目标

`$` 按位置区分引用 / 定义,不做命名空间映射。

- **值侧 = 逐字引用**(写变量全名):`m:$gap` → `margin:var(--gap)`、`c:$color-card-red` → `color:var(--color-card-red)`。
- **属性侧 = 定义**:`$size:2.5rem` → `--size:2.5rem`;可带条件 `$size:2.5rem@dark`。
- 与调色板短写 `name-NN`(#13)是两条独立路径,互不映射。

## 验收标准

- [ ] `m:$gap` → `margin:var(--gap)`。
- [ ] `c:$color-card-red` → `color:var(--color-card-red)`(逐字,不映射调色板)。
- [ ] `$size:2.5rem` → `--size:2.5rem`(属性侧定义)。
- [ ] `$size:2.5rem@dark` → 在 dark 条件作用域下定义该变量(与 #02/#16 协作)。
- [ ] `m:$gap@dark` 与 `m:$gap@light` 各自落在对应模式作用域。
- [ ] `$` 路径与 `bg:red-06` 路径互不干扰(两条独立)。
- [ ] 单测:值侧引用、属性侧定义、带条件定义、模式感知 共 4 类。
