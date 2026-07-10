# Rule inset component 边界

状态：implemented vocabulary decision

TeaCSS 为 CSS Gap Decorations 保留 cap 和 junction 的 component shorthand，但不继续暴露它们的 start/end 细分。

## 当前 token

```txt
rule-inset-cap:
rule-column-inset-cap:
rule-row-inset-cap:

rule-inset-junction:
rule-column-inset-junction:
rule-row-inset-junction:
```

`junction` 保留完整拼写，不使用 `jun` 或 `join`。`column` / `row` 也保持完整单词。每个 token 直接生成同名语义的 CSS property；cap 和 junction shorthand 接受单值或 CSS pair form。

## 不提供的细分

以下 column/row endpoint utility 不属于 standard preset：

```txt
rule-column-inset-cap-start:
rule-column-inset-cap-end:
rule-row-inset-cap-start:
rule-row-inset-cap-end:

rule-column-inset-junction-start:
rule-column-inset-junction-end:
rule-row-inset-junction-start:
rule-row-inset-junction-end:
```

旧的 `jun` 及 `jun-start` / `jun-end` 写法也不保留 alias。Storybook 只为 `rule-inset-cap` 与 `rule-inset-junction` 保留 component 页面，并在每页合并 generic、column 和 row token reference。

## 独立 start/end 家族

`rule-inset-start:` / `rule-inset-end:` 以及对应的 column / row token 不属于 cap/junction 的二次细分，继续保留：

```txt
rule-inset-start:
rule-column-inset-start:
rule-row-inset-start:

rule-inset-end:
rule-column-inset-end:
rule-row-inset-end:
```

这些名称表达 gap segment endpoint，不能套用 element-relative 的 `s/e/u/n` 方向码。
