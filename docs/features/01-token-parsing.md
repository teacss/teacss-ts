# 01 · Token 解析骨架

- **优先级**:P0 · **范围**:core(`extractors/split` + `parseToken` 前处理)· **依赖**:— · **规模**:M · **风险**:M
- **来源**:proposal-v0 §核心、§Token 形态、§结构规则 1–2

## 目标

把一个 class token 拆成稳定的内部结构,为后续所有解析提供地基。一个 token 形如:

```txt
(property:value | keyword)[!](@cond)*
```

- **声明两种形态**:`property:value`(如 `p:4`)或**裸关键字**(无 depth-0 `:`,如 `flex`、`items-center`、`truncate`)。
- **切分规则**:按**第一个 depth-0 的 `:`** 切分属性/值;`()` `[]` 内的 `:` 不算;value 延伸到**第一个 depth-0 的 `!` 或 `@`** 为止。
- **`!important`**:紧跟 value 的后缀 `!`(`bg:red!`)。
- 一个 token 的输出可以是多声明 / 整段 raw CSS,`!` 与 `@cond` 作用于**整段输出**。

## 验收标准

- [ ] `bg:red` 拆成 `property=bg`、`value=red`、无 cond;`flex` 识别为裸关键字(走静态 rule)。
- [ ] `w:calc(100%-1rem)` 不被 `()` 内字符误切;value 完整保留为 `calc(100%-1rem)`。
- [ ] `bg:red!` 识别出 important 标记,value 为 `red`(不含 `!`)。
- [ ] `bg:red!@hover` 同时识别 important 与一个 `@cond`,边界正确(value=`red`,important=true,cond=`hover`)。
- [ ] `content:[""]@>li::after` 中 `[]` 原文区内的 `:` / `>` 不参与切分。
- [ ] `truncate`(一条 rule 输出多声明)与 `truncate@md`(整段挂条件)均合法解析。
- [ ] 单测覆盖:纯声明、裸关键字、带 important、带单/多 `@cond`、`()`/`[]` 内含分隔符 共 6 类。
