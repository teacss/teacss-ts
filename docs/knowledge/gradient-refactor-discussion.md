# 渐变体系现状

状态：当前实现

日期：2026-07-10

关联：

- [渐变装配规范](../specs/v00.01-gradient-assembly.md)
- [渐变表面组件规范](../specs/v00.02-gradient-surface-components.md)
- [渐变色标显式字段语法](gradient-stop-explicit-fields.md)

## 当前体系

- `bg-gradient:*` 生成背景渐变。
- `border-gradient:*` 生成边框渐变。
- 每个表面只生成一层渐变。
- 遮罩渐变不属于这套共享体系。

支持的渐变类型：

```txt
linear
radial
conic
repeating-linear
repeating-radial
repeating-conic
```

## 共享组件

`g-*` 是背景与边框共用的同元素状态：

```txt
g-<component>:<value>
bg-g-<component>:<value>
border-g-<component>:<value>
```

取值顺序：

```txt
当前表面覆盖
-> 全局组件
-> 表面默认值
```

单独使用 `g-*` 不会生成可见渐变。

## 渐变色标

支持索引 `0` 至 `9`：

```txt
g-<index>-color:<color>
g-<index>-offset:<length-percentage>
g-<index>-angle:<angle-percentage>
g-<index>:none
```

- 索引 `0` 和 `9` 默认启用。
- 索引 `1` 至 `8` 在写入有效字段后启用。
- `color`、`offset` 与 `angle` 独立覆盖。
- `none` 禁用同一范围内的对应色标。
- 表面字段优先于全局字段。

内部位置状态分为：

- `offset`：用于线性和径向渐变中色标沿渐变轴或半径的位置，接受长度或百分比。
- `angle`：用于锥形渐变的角度或百分比位置。

percentage 与 CSS variable 只进入显式指定的字段；`offset` 和 `angle` 可以在同一 index 与 scope 中共存。

## 输出边界

- 普通 `bg-image:*`、`border-image:*` 和 `border-image-source:*` 不进入渐变组件装配。
- 背景组件与边框组件互不冲突。
- 同一表面的渐变类型后写覆盖先写。
- 当前实现、测试、Storybook 和生成词表均以现行规范为准。
