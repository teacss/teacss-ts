# CSS Tree 简介

`css-tree` 是一个专门处理 CSS 的解析、遍历、转换和生成工具库。它的核心能力是把 CSS 文本转换成结构化 AST，再基于 AST 做校验、分析、裁剪、重写，最后重新输出 CSS。

对 TeaCSS 这类要处理样式语法、规则组合和输出生成的项目来说，`css-tree` 的价值在于它提供了比普通字符串处理更稳定的语法级能力，又比自己维护一套 CSS AST 成本低得多。

## 它解决什么问题

当样式处理逻辑开始涉及“语法结构”时，纯字符串方案会很快变脆：

- 很难正确识别嵌套结构
- 选择器、声明和值的边界处理容易出错
- 校验某段 CSS 是否合法不够直接
- 做规则级变换时容易破坏输出结构
- 后续想做压缩、规范化或静态分析时扩展困难

`css-tree` 的作用就是把这些工作放到 AST 层完成，让行为更可预测。

## 为什么适合 TeaCSS

TeaCSS 本身是围绕样式生成与转换展开的，未来很容易遇到这些需求：

- 校验生成后的 CSS 结构是否合法
- 分析某条规则里的选择器或声明
- 对输出做规范化或最小化处理
- 基于 AST 做更细粒度的转换
- 为调试、诊断或高级特性提供语法级信息

如果 TeaCSS 的某些能力开始从“拼 CSS”走向“理解 CSS”，那么 `css-tree` 会比继续堆字符串规则更稳。

## 常见用法

### 解析 CSS

```ts
import * as csstree from "css-tree";

const ast = csstree.parse(".btn { color: red; }");
```

解析后的 `ast` 可以进一步遍历、修改，或者重新生成字符串。

### 生成 CSS

```ts
const css = csstree.generate(ast);
```

这适合把 AST 变换结果重新输出为标准 CSS。

### 遍历 AST

```ts
csstree.walk(ast, (node) => {
  if (node.type === "ClassSelector") {
    console.log(node.name);
  }
});
```

这对于分析选择器、声明值或特定语法节点很有用。

## TeaCSS 里适合怎么用

在 TeaCSS 里，`css-tree` 更适合放在生成后处理、规则分析或语法校验层，而不是替代整个核心语义系统：

- `packages-engine/core`：对最终生成的 CSS 做校验或结构化处理
- `packages-presets/rule-helpers`：在需要理解选择器或值语法时做辅助分析
- 调试工具：输出更精确的语法错误信息

如果 TeaCSS 当前某段逻辑只是简单拼接固定格式 CSS，那么未必需要引入 AST；但一旦开始处理复杂选择器、值表达式或结构化优化，`css-tree` 会更合适。

## 最小示例

下面这个例子会解析 CSS，找到颜色声明并改写后重新输出：

```ts
import * as csstree from "css-tree";

const ast = csstree.parse(".button { color: red; padding: 8px; }");

csstree.walk(ast, (node) => {
  if (node.type === "Declaration" && node.property === "color") {
    node.value = csstree.parse("blue", {
      context: "value",
    });
  }
});

console.log(csstree.generate(ast));
// .button{color:blue;padding:8px}
```

这个模式适合在 TeaCSS 产出结果后做语法级修正、检查或规范化。

## 使用建议

- 把 `css-tree` 用在确实需要语法理解的地方，不要把简单文本拼接全部 AST 化
- 优先把它放在生成后处理或分析层，避免过早把解析复杂度推入核心流程
- 对外部输入或用户编写的样式片段，优先通过解析来校验合法性
- 如果后续要做规则合并、压缩或标准化，尽量统一在 AST 层实现

## 不适合它的场景

以下情况不一定要用 `css-tree`：

- 只是输出固定模板字符串
- 样式结构完全由内部逻辑保证，不需要额外校验
- 当前逻辑不需要理解选择器和值的语法结构

这些场景里，直接字符串生成通常更简单。

## 总结

`css-tree` 适合 TeaCSS 在 CSS 语法分析、结构化校验和输出变换上的扩展需求。它的价值不在于“替代所有字符串处理”，而在于当项目需要真正理解 CSS 结构时，提供一个稳定、成熟、可维护的 AST 工具层。