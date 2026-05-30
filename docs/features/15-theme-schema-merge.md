# 15 · theme schema + 深合并 + `$reset`

- **优先级**:P2 · **范围**:core(`mergeDeep`/`mergeThemes` 加 `$reset`)+ preset(默认 theme)· **依赖**:—(低依赖,可并行早做)· **规模**:M · **风险**:M
- **来源**:proposal-v0 §主题 / Theme

## 目标

定义 theme/token schema,并与默认主题**深合并**;整类替换用显式重置。

- 类别:`colors`(具名色,各含 `01`–`12`)、`spacing`(单基数)、`breakpoints`、`containers`、`radius`、`font`、`shadow`。
- **所有类别一致深合并**(含 breakpoints,不像 UnoCSS 给它开特例)。
- 整类替换:`{ $reset: true, … }`。
- token 编译成命名空间 CSS 变量(`--color-red-06`、`--spacing`、`--radius-md`、`--breakpoint-sm` …)。

## 验收标准

- [ ] 用户 `theme.colors.red['06']` 覆盖默认,其它色阶保留(深合并)。
- [ ] `theme.breakpoints` 同样走深合并(无特例)。
- [ ] `{ $reset: true, ... }` 使该类别**整体替换**而非合并。
- [ ] 默认 theme 提供 red/blue/slate 等具名色(各 12 档)、spacing、breakpoints、containers。
- [ ] token 输出为命名空间 CSS 变量(供 #13/#14 消费)。
- [ ] `mergeThemes`/`mergeDeep` 单测:深合并、`$reset` 重置、多源叠加 共 3 类。
