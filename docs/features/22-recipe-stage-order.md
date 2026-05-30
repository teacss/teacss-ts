# 22 · Recipe 三段发射顺序

- **优先级**:P4 · **范围**:core(generator)· **依赖**:20 · **规模**:S · **风险**:L
- **来源**:proposal-v1 §Recipes(CSS 产出:排序)

## 目标

发射顺序固定 **base → variant → compound**,得覆盖优先级 **compound > variant > base**。因为都裹 `:where()`(特异性恒 0),只靠源序决胜。

- 每个 block 写 `meta.sort`(base < variant < compound),喂层内排序。
- 同组 variant(`sm`/`md`)data 值互斥,不同时命中。
- 跨组(`size`+`tone`)都命中时按配置声明序、后者胜。

## 验收标准

- [ ] 同一 part 同一属性,compound 段在输出中位于 variant 之后、variant 在 base 之后。
- [ ] 当 compound 与 variant 设同一属性,compound 胜(源序在后)。
- [ ] 跨组 variant 都命中时,按配置声明序、后者胜。
- [ ] `NormalizedRecipeBlock.sort` 正确映射到层内 sort。
- [ ] 单测:base<variant<compound 顺序、compound 覆盖 variant、跨组声明序 共 3 类快照。
