# 04 · 选择器转义扩展

- **优先级**:P0 · **范围**:core(`utils/escape.ts`、`toEscapedSelector`)· **依赖**:01,02 · **规模**:S · **风险**:L
- **来源**:proposal-v0 §Token 形态(选择器生成)

## 目标

token 整体作为 class 名,生成 CSS 时**转义全部特殊字符**。引擎自动处理。

- 转义字符至少含:`: @ / [ ] ! . #`(及其它 CSS 标识符非法字符)。
- 本 feature **只负责 class 名转义**(`.bg\:red\@hover`)。
- **真实选择器的拼接**(`@hover`→追加 `:hover`、`@::after`→`::after`、`@>li`→` > li`)由 #02 归一 + #05–#11 的变体 handler 产出,**不在本 feature**。两者拼在一起才是完整选择器 `.bg\:red\@hover:hover`。

## 验收标准

- [ ] `bg:red` → 选择器 `.bg\:red`。
- [ ] `bg:red@hover` → `.bg\:red\@hover:hover`(class 名转义 `@`,尾部拼真实 `:hover`)。
- [ ] `bg:red-06/50` → class 名中 `/` 被转义。
- [ ] `content:[""]` → `[` `]` `"` 正确转义。
- [ ] `bg:red!` → `!` 在 class 名中转义。
- [ ] 转义结果是合法 CSS 选择器(可被浏览器/解析器接受)。
- [ ] 单测以快照断言若干 token 的完整输出选择器字符串。
