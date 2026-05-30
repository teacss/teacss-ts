# 13 · 调色板与 `/`

- **优先级**:P2 · **范围**:preset-standard(rules)· **依赖**:01(软依赖 #15:`var(--color-*)` 的定义由 #15 emit)· **规模**:M · **风险**:M
- **来源**:proposal-v0 §值 2、§值 3、§符号职责(`/`)
- **主题依赖**:rule 只输出 `var(--color-red-06)` 字符串(本 feature 单测可独立验证);该变量的 `:root` 定义由 #15 产出,**运行时 resolve 依赖 #15**。

## 目标

定义颜色与 `/` 的语义。

- **调色板色必须带色阶 `01`–`12`**(两位零填充):`bg:red-06` → `var(--color-red-06)`。
- **裸色名 = CSS 原始值**:`c:red`→`color:red`、`currentColor`/`transparent`/`#fff` 原样。
- **`/`**:颜色后(0–100)= 透明度(`bg:red-06/50`);其余位置原样 CSS 字面(`aspect:16/9`、`grid-row:1/3`);**`/` 不是全局分数操作符**,但属性 rule 可自行解释(`w:1/2`→`width:50%`)。

## 验收标准

- [ ] `bg:red-06` → `background: var(--color-red-06)`。
- [ ] `c:slate-12` → `color: var(--color-slate-12)`。
- [ ] `c:red`(无色阶)→ `color:red`(原始值);`c:transparent`/`c:#fff` 原样。
- [ ] `bg:red-06/50` → 50% 不透明度(实现方式自定,但视觉等价)。
- [ ] `aspect:16/9` → `aspect-ratio:16/9`(`/` 原样保留)。
- [ ] `w:1/2` → `width:50%`(属性 rule 自行解释,非全局规则)。
- [ ] 色阶非法(如 `red-6`、`red-13`)有明确行为(报错或不匹配)。
- [ ] 单测:色阶色、原始色、透明度、原样 `/`、rule 解释分数 共 5 类。
