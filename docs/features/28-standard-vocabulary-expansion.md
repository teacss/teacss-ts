# 28 · 标准 preset 词汇扩充(布局 / 尺寸 / 排版 / 圆角)

- **优先级**:P2 · **范围**:preset(新增 `rules/*`)· **依赖**:01,12 (~15) · **规模**:L · **风险**:L
- **来源**:proposal-v0 示例与 §值 1;审查发现的覆盖缺口(2026-05)

## 背景(缺口)

v0 **语言**已完整,但 `presetStandard` 当前只挂载了 spacing / color /
accessibility / interactivity / theme-var 五类规则。提案示例与 recipe 常用的大量
工具类**尚未实现**,目前产出为空:

```txt
w:4  h:4  size:4        => (空)   尺寸
gap:2  flex-col         => (空)   布局
grid-cols:3             => (空)   网格
items-center  justify-center  shrink:0  => (空)  flex 对齐 / 关键字
r:md                    => (空)   圆角(theme.radius 已有,无规则消费)
text:sm                 => (空)   排版
```

> 非语言缺陷:这些都是 `presetStandard` 的**词汇覆盖**问题。补齐的工具会自动可用于
> 普通 class、shortcut 与 recipe(三者走同一解析管线)。

## 目标

补齐常用工具词汇,与 proposal-v0 的语法 / scale / theme 取值约定一致(冒号语法、
`4 = calc(var(--spacing) * 4)`、调色板 / `theme.*` 经 CSS 变量)。

建议**分批**落地,每批独立 PR + 测试:

1. **尺寸**:`w:` / `h:` / `min-w:` / `max-w:` / `min-h:` / `max-h:` / `size:`
   (scale + 任意值 + `auto` / `full` / 分数 `1/2`)。
2. **布局**:`flex` / `flex-row` / `flex-col` / `inline-flex` / `grid` / `inline-grid` /
   `gap:` / `items-*` / `justify-*` / `shrink:` / `grow:` / `basis:`。
3. **网格**:`grid-cols:` / `grid-rows:` / `col-span:` / `row-span:`。
4. **排版**:`text:`(字号 + 行高)/ `font:`(字重 / 字族)/ `leading:` / `tracking:` /
   `text-center` 等对齐。
5. **圆角 / 边框 / 其它**:`r:`(消费 `theme.radius`)/ `border:` / `shadow:` / `opacity:` 等。

## 验收标准

- [ ] 每批工具产出符合 proposal-v0 的值语义(scale / 任意值 / theme 变量 / 关键字)。
- [ ] `w:4` → `width:calc(var(--spacing) * 4)`;`w:[100px]` → `width:100px`;`w:1/2` → `width:50%`。
- [ ] `flex-col` → `display:flex;flex-direction:column`;`items-center` → `align-items:center`。
- [ ] `grid-cols:3` → `grid-template-columns:repeat(3, minmax(0, 1fr))`(或既定约定)。
- [ ] `r:md` → `border-radius:var(--radius-md)`(消费 `theme.radius`)。
- [ ] `text:sm` → 字号(+ 行高,按约定)。
- [ ] 各批工具支持 `@cond` 与 `!important`(走现有管线,免额外处理)。
- [ ] 每批 ≥ 一组快照 / 断言测试;无既有规则回归。
- [ ] `docs/features/README.md` 的清单 / 节奏更新(本 feature 拆批跟踪)。
