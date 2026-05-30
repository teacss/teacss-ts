# 17 · 层级与 outputToCssLayers

- **优先级**:P2 · **范围**:core(`constants.ts`、generator)· **依赖**:—(低依赖,可并行早做)· **规模**:S · **风险**:L
- **来源**:proposal-v0 §层级与覆盖。**注**:core 已基本具备,本 feature 以**确认 + 补测**为主。

## 目标

确认默认层级顺序与覆盖优先级,并可选输出为原生 CSS `@layer`。

```txt
imports(-200) properties(-150) preflights(-100) shortcuts(-10) recipes(-5) dynamic(-1) default(0)
```

- 输出按 layer order 升序;覆盖优先级 default > dynamic > recipes > shortcuts > preflights。
- 同层内:源序 + 排序(后者胜);`!`(important)最高。
- `outputToCssLayers` 可输出原生 `@layer`。

## 验收标准

- [ ] `DEFAULT_LAYERS` 数值与提案一致(已有,断言锁定)。
- [ ] 工具类(default)能覆盖 recipe(recipes,-5)默认值。
- [ ] 同层内后定义胜出;`!important` 最高优先。
- [ ] `outputToCssLayers: true` 输出 `@layer name1, name2, …;` 头与各层包裹。
- [ ] 自定义 `layers` / `sortLayers` 生效。
- [ ] 单测:层序、跨层覆盖、`outputToCssLayers` 输出 共 3 类。
