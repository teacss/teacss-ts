---
source: v12-api-1-0-inventory
status: done
priority: P1
target-version: 0.8.2
---

# 1.0 前 API 整理

来自 [v12 提案](../proposals/v12-api-1-0-inventory.md) 的“1.0 前整理”，2026-10-14 接受并实现，随 0.8.2 发布（2026-10-14 已发布）。
破坏性变更，不留别名；替换表在 [Skill 升级指南](../../skills/teacss/references/upgrading.md#from-081)
与 [0.8 升级指南](../guides/upgrading-to-0-8.md)。

## 契约

| 包 | 变更后 |
| --- | --- |
| `teacss` | 没有主入口，`exports` 无 `.`、无 `types`；保留 `teacss` 命令与 `./cli`、`./core`、`./preset-*` |
| `@teacss/cli` | 不注册命令，不发布 `bin/`；`.` 与 `./cli` 导出不变（`teacss` 的命令通过 `./cli` 运行） |
| `@teacss/rsbuild` | 只导出 `pluginTeacss`、`generateEntryCss`、`makeReadSources` 及三个选项类型；实现在 `src/plugin.ts` |
| `@teacss/directives` | 主入口不再导出 `customToTheme`、`diagnoseCustom`、`parseEntry`、`resolvePresets` |
| `@teacss/inspector` | 注释与警告称 Vite 插件为 `pluginTeacss()` |

不变：跨包引用的内部导出（`@teacss/core`、`@teacss/config`、`@teacss/rule-helpers`、`@teacss/runtime`）；两个 `defineConfig`；
默认导出与具名导出并存。

## 验收

- `teacss` 包测试断言没有主入口；`check-packaging` 不再要求 `@teacss/cli` 带可执行文件。
- `bun run verify` 通过。
- teasim 仓库不受影响：它们只用 `teacss/core`、`teacss/preset-*`、`@teacss/classes`、各适配器的 `pluginTeacss`、
  `@teacss/rsbuild` 的 `generateEntryCss` 与 `makeReadSources`、`@teacss/config` 的 `resolveEntryConfig` 与 `parseEntry`
  （2026-10-14 检索 astro、react、brands）。
