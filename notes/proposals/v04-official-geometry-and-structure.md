---
status: accepted
priority: P2
target-version: 0.6.9
---

# Official 几何修正与两组结构名称

提案日期与接受日期：2026-10-08。来源：teasim/astro 请求把 Astra 的 51 个本地
`@shortcut` 并入 Official，以便删除 `@teasim/astra/index.css`。

## 1. 归属结论

[跨框架样式提案](v01-official-cross-framework-styles.md)已确定 Official 只提供
不带颜色的结构，角色配色由各框架维护。Astra 的 `themed-*`、`muted-*`、表面颜色
wrapper、`outline-face`、`field-shell`、按钮与对话框组合都属于"Official 结构 +
本地配色或业务组合"，继续留在 Astra，由其 recipe 直接组合现有 Official 名称。

只有不依赖配色、能独立描述和验证的职责进入 Official。用户于 2026-10-08 接受以下
五项并授权以 0.6.9 发布。

## 2. 范围

| 项目 | 类型 | 内容 |
| --- | --- | --- |
| `chevron-up/down/left/right` | 修正 | 旋转后的 V 形视觉中心偏向尖端；在局部坐标中反向平移，使四个方向和旋转过程都居中 |
| `breadcrumb-item` | 修正 | 分隔符同样偏向下一项；按书写方向镜像平移 |
| `popover-content--*` | 修正 | 改用 `self-` 定位关键字，修复 top-layer 弹层在 RTL 下贴错边；外边距只留在放置轴，交叉轴显式为 0 |
| `focus-shadow-within` | 新名称 | 与 `focus-shadow` 相同的阴影焦点环，由 `:focus-within` 触发 |
| `sheet--top/right/bottom/left` | 新名称 | 物理四边抽屉，补充现有逻辑方向 `sheet--block-start` 等 |

不新增颜色、尺寸刻度或 recipe；现有名称不改名。详细契约见
[实施规格](../specs/v04.1-official-geometry-and-structure.md)。
