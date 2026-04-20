# Magic String 简介

`magic-string` 是一个面向源码改写场景的字符串编辑工具。它适合在保留原始文本结构的前提下，对代码做局部插入、删除、覆盖和移动，并生成可靠的 sourcemap。

对 TeaCSS 这类需要把输入源码转换为输出结果的项目来说，它比手写字符串拼接更稳，也比直接操作 AST 更轻量，尤其适合以下场景：

- 对源代码做局部替换
- 保留原始位置信息
- 为调试或报错生成 sourcemap
- 在解析结果明确后，按范围回写源码

## 为什么适合 TeaCSS

TeaCSS 当前的核心工作更接近“基于源码位置的转换”，而不是完整的 JavaScript 编译器流程。`magic-string` 的优势正好在这里：

- 输入和输出都还是文本
- 修改通常是基于起止位置
- 需要尽量保留原始结构，减少无关改动
- 后续如果要输出 sourcemap，成本较低

如果只是把几段文本重新拼起来，普通字符串操作也能做；但一旦开始出现多段替换、前后插入、错误定位、调试映射，`magic-string` 会明显更稳。

## 常用 API

### 创建实例

```ts
import MagicString from "magic-string";

const source = "color: red;";
const ms = new MagicString(source);
```

### `append` / `prepend`

在整体末尾或开头追加内容。

```ts
ms.append("\nbackground: blue;");
ms.prepend("/* generated */\n");
```

### `appendLeft` / `appendRight`

在指定位置左侧或右侧插入内容，不覆盖原内容。

```ts
ms.appendLeft(0, "/* before */\n");
ms.appendRight(source.length, "\n/* after */");
```

### `overwrite`

用新内容覆盖指定范围。

```ts
ms.overwrite(7, 10, "blue");
```

这适合已知某个 token 或片段的起止位置，并且要原地替换的情况。

### `remove`

删除指定范围。

```ts
ms.remove(0, 7);
```

### `toString`

获取最终输出。

```ts
const output = ms.toString();
```

### `generateMap`

生成 sourcemap。

```ts
const map = ms.generateMap({
  hires: true,
  source: "input.tea",
  includeContent: true,
});
```

## 最小示例

下面这个例子把一段 TeaCSS 风格的输入改写成另一段输出：

```ts
import MagicString from "magic-string";

const source = "button { color: red; }";
const ms = new MagicString(source);

const start = source.indexOf("red");
const end = start + "red".length;

ms.overwrite(start, end, "blue");

console.log(ms.toString());
// button { color: blue; }
```

如果后面 TeaCSS 的解析器已经能产出节点位置，例如 `start` 和 `end`，那么 `magic-string` 就可以直接作为输出阶段的底层编辑工具。

## 使用建议

- 先解析，再修改，不要一边扫描一边随意拼接字符串
- 尽量基于明确的起止位置做 `overwrite` 或 `remove`
- 多次改写同一段内容时，先设计好变换顺序，避免范围重叠
- 如果未来需要调试映射，尽早统一走 `magic-string`，不要混用太多手写字符串拼接

## 什么时候不需要它

以下情况不一定要上 `magic-string`：

- 只是生成一段全新的字符串
- 不关心原始位置信息
- 不需要 sourcemap
- 修改逻辑非常简单，且没有局部编辑需求

在这些场景里，直接模板字符串往往更简单。

## 总结

`magic-string` 适合 TeaCSS 这类“以源码位置为中心的文本变换”场景。它的核心价值不是“更复杂”，而是让局部改写、结果输出和 sourcemap 生成保持一致，减少后续维护成本。