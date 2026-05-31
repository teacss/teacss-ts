# 27 · 颜色规则的任意值 `[]` 归一化(缺口修复)

- **优先级**:P2 · **范围**:preset(`rules/colors.ts`)· **依赖**:03,13 · **规模**:S · **风险**:L
- **来源**:proposal-v0 §值 6 / §结构规则 4;审查发现的实现偏差(2026-05)

## 背景(缺陷)

任意值 `[]` 的归一化(`normalizeArbitraryValue`:剥括号、`_`→空格)已在 core 实现(#03),且 **spacing 规则已正确调用**:

```txt
p:[3px]        => .p\:\[3px\]{padding:3px;}            ✅
m:[1rem_2rem]  => .m\:\[1rem_2rem\]{margin:1rem 2rem;} ✅
```

但**颜色规则没有调用它**,导致括号漏进输出:

```txt
bg:[#fff]      => .bg\:\[\#fff\]{background-color:[#fff];}   ❌ 应为 #fff
c:[red]        => .c\:\[red\]{color:[red];}                  ❌ 应为 red
```

`bg:[#fff]/50` 也连带受影响:透明度包了未归一化的值
(`color-mix(in srgb, [#fff] 50%, transparent)`)。

> 注:这是 **preset 级词汇缺口**,非 v0 语言缺陷;core 的归一化原语完备,只是 `rules/colors.ts` 未接入。

## 目标

让颜色规则(`c:` / `bg:` 及任何颜色取值路径)在取到 `[…]` 任意值时,先经
`normalizeArbitraryValue` 归一化,再产出 CSS / 进入 `color-mix`。

## 验收标准

- [ ] `bg:[#fff]` → `background-color:#fff`。
- [ ] `c:[red]` → `color:red`。
- [ ] `bg:[#fff]/50` → `color-mix(in srgb, #fff 50%, transparent)`。
- [ ] `bg:[var(--x)]` → `background-color:var(--x)`(`()` 内 `_` 保持字面)。
- [ ] 既有调色板 / 裸名 / 透明度路径无回归(`bg:red-06`、`c:red`、`bg:red-06/50`)。
- [ ] 单测:任意值色、任意值 + 透明度、`var()` 任意值、无回归 共 4+ 类。
