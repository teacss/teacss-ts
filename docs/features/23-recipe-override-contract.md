# 23 · Recipe 覆盖契约确认

- **优先级**:P4 · **范围**:core(验证 / 测试)· **依赖**:21 · **规模**:S · **风险**:L
- **来源**:proposal-v1 §Recipes(覆盖契约)

## 目标

确认「recipe 默认值让位于任何 class」由**特异性 + 层级**保证,**不写逐属性合并 resolver**。

- recipe 规则裹 `:where()`(特异性 0)+ recipes 层(-5),任何 utility / shortcut / 用户 `className` 自然盖过。
- **明确不动** `clearIdenticalEntries` / `entriesToCss`(不做「同属性后者覆盖前者」)。

## 验收标准

- [ ] recipe 设 `color:blue`,元素同时有工具类 `c:red`(default 层、特异性 ≥ 0.0.1)→ 最终 `red`。
- [ ] 用户 `className`(普通 class)能盖过 recipe 默认。
- [ ] shortcut(shortcuts 层 -10)与 recipe(-5)、utility(default 0)三者覆盖关系符合层序。
- [ ] `clearIdenticalEntries`/`entriesToCss` 未被改动(diff 为空,断言/审查确认)。
- [ ] 文档明确记载:覆盖靠特异性 + 层序,非逐属性合并。
- [ ] 单测:utility 覆盖 recipe、className 覆盖 recipe 共 2 类(可用生成 CSS + 断言特异性/层序间接验证)。
