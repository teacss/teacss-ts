# 18 · Shortcuts

- **优先级**:P3 · **范围**:core(`expandShortcut`/`stringifyShortcuts`)· **依赖**:01,02 · **规模**:S · **风险**:L
- **来源**:proposal-v1 §Shortcuts。**注**:core 已基本满足,本 feature 以**核对 + 补**为主。

## 目标

与 UnoCSS 一致:配置定义,**编译成同名 class**(非展开成原子类、非内联)。

- 静态:`{ btn: 'inline-flex items-center p:4 r:md' }`。
- 动态:`[/^btn-(.*)$/, ([, c]) => 'bg:'+c+'-04 …']`。
- `btn` → `.btn { …合并样式… }`;含条件工具(`bg:blue-07@hover`)生成附加规则 `.btn:hover { … }`。
- `@cond` 作用于**整个 shortcut class**:`btn@hover` → `.btn\@hover:hover { … }`(不分配到每条)。
- 输出到 `shortcuts` 层(-10);后定义优先;可引用其他 shortcut。

## 验收标准

- [ ] 静态 `btn` → `.btn { … }`(同名 class,合并样式)。
- [ ] 动态 `btn-green` 经正则展开正确。
- [ ] 含条件工具:`btn`(内含 `bg:blue-07@hover`)→ 基础 `.btn{…}` + `.btn:hover{…}`。
- [ ] `btn@hover` → `.btn\@hover:hover { … }`(整体加条件,非逐条)。
- [ ] shortcut 引用 shortcut 可递归展开(有深度上限)。
- [ ] 与 v0 分组 `{}`(#24)区分:`{}` 内联无名展开、shortcut 命名 class 合并。
- [ ] 单测:静态、动态、含条件、`@cond` 整体、嵌套引用 共 5 类。
